// src/hooks/useAdminApi.ts
// Each function: 1) persists to PostgreSQL via the REST API,
// 2) mirrors the change into the React context so the storefront
//    updates immediately without a page reload.
// If the backend is unreachable the context is still updated (graceful degradation).

import { useCallback } from 'react';
import { api } from '../lib/api';
import { useSiteConfig, type BannerPlacement } from '../context/SiteConfigContext';
import { useProducts }   from '../context/ProductsContext';
import { useOrders }     from '../context/OrdersContext';

type OK   = { ok: true };
type Fail = { ok: false; message: string };
type Res  = OK | Fail;

function fail(err: unknown): Fail {
  return { ok: false, message: (err as Error).message ?? 'Request failed.' };
}

export function useAdminApi() {
  // ── context writers ───────────────────────────────────────
  const {
    updateBanner, deleteBanner, addBanner,
    updateCoupon, deleteCoupon, addCoupon,
    updateReviewStatus, replyToReview, deleteReview,
    togglePaymentMethod, updateSettings, sendEmailCampaign,
  } = useSiteConfig();

  const { updateProduct, deleteProduct, addProduct } = useProducts();
  const { updateOrderStatus, updateOrderNote, markAllNotificationsRead } = useOrders();

  // ── Dashboard ─────────────────────────────────────────────
  const fetchAnalytics = useCallback(async () => {
    try {
      return await api.get<{
        summary: Record<string, string>;
        topProducts: { product_name: string; units_sold: string; revenue: string }[];
      }>('/orders/admin/analytics');
    } catch { return null; }
  }, []);

  // ── Products ──────────────────────────────────────────────
  const apiCreateProduct = useCallback(async (data: Record<string, unknown>): Promise<Res> => {
    try {
      const p = await api.post<Record<string, unknown>>('/products', data);
      addProduct({
        name: String(p.name ?? ''),
        shortDescription: String(p.short_description ?? ''),
        description: String(p.description ?? ''),
        price: Number(p.price),
        regularPrice: Number(p.regular_price ?? p.price),
        badge: (p.badge ?? null) as 'New' | 'Trending' | 'Sale' | null,
        category: p.category as 'Horse Equipment' | 'Rider Gear' | 'Horse Care' | 'Riding Apparel',
        productType: p.product_type as 'Helmets' | 'Footwear' | 'Gloves' | 'Accessories',
        gender: p.gender as 'Men' | 'Women',
        image: String(p.image ?? ''),
        images: (p.images as string[]) ?? [],
        stock: Number(p.stock ?? 0),
        sku: String(p.sku ?? ''),
        brand: String(p.brand ?? ''),
        tags: (p.tags as string[]) ?? [],
      });
      return { ok: true };
    } catch (err) { return fail(err); }
  }, [addProduct]);

  const apiUpdateProduct = useCallback(async (id: string, data: Record<string, unknown>): Promise<Res> => {
    try {
      const p = await api.patch<Record<string, unknown>>(`/products/${id}`, data);
      updateProduct(id, {
        name: String(p.name ?? ''),
        shortDescription: String(p.short_description ?? ''),
        description: String(p.description ?? ''),
        price: Number(p.price),
        regularPrice: Number(p.regular_price ?? p.price),
        badge: (p.badge ?? null) as 'New' | 'Trending' | 'Sale' | null,
        category: p.category as 'Horse Equipment' | 'Rider Gear' | 'Horse Care' | 'Riding Apparel',
        productType: p.product_type as 'Helmets' | 'Footwear' | 'Gloves' | 'Accessories',
        gender: p.gender as 'Men' | 'Women',
        image: String(p.image ?? ''),
        images: (p.images as string[]) ?? [],
        stock: Number(p.stock ?? 0),
        sku: String(p.sku ?? ''),
        brand: String(p.brand ?? ''),
        tags: (p.tags as string[]) ?? [],
      });
      return { ok: true };
    } catch (err) { return fail(err); }
  }, [updateProduct]);

  const apiDeleteProduct = useCallback(async (id: string): Promise<Res> => {
    try {
      await api.delete(`/products/${id}`);
      deleteProduct(id);
      return { ok: true };
    } catch (err) { return fail(err); }
  }, [deleteProduct]);

  const apiUpdateStock = useCallback(async (productId: string, variantId: string, stock: number): Promise<Res> => {
    try {
      await api.patch(`/products/${productId}/stock`, { variantId, stock });
      return { ok: true };
    } catch (err) { return fail(err); }
  }, []);

  // ── Orders ────────────────────────────────────────────────
  const apiUpdateOrderStatus = useCallback(async (id: string, status: 'Pending' | 'Delivered' | 'Canceled'): Promise<Res> => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      updateOrderStatus(id, status);
      return { ok: true };
    } catch (err) { updateOrderStatus(id, status); return fail(err); }
  }, [updateOrderStatus]);

  const apiUpdateOrderNote = useCallback(async (id: string, note: string): Promise<Res> => {
    try {
      await api.patch(`/orders/${id}/note`, { note });
      updateOrderNote(id, note);
      return { ok: true };
    } catch (err) { updateOrderNote(id, note); return fail(err); }
  }, [updateOrderNote]);

  const apiMarkAllRead = useCallback(async (): Promise<Res> => {
    try {
      await api.post('/orders/notifications/read-all', {});
      markAllNotificationsRead();
      return { ok: true };
    } catch (err) { markAllNotificationsRead(); return fail(err); }
  }, [markAllNotificationsRead]);

  // ── Banners ───────────────────────────────────────────────
  const apiAddBanner = useCallback(async (data: Record<string, unknown>): Promise<Res> => {
    try {
      const b = await api.post<Record<string, unknown>>('/campaigns/banners', data);
      addBanner({
        placement: b.placement as BannerPlacement,
        subtitle: String(b.subtitle ?? ''),
        title: String(b.title ?? ''),
        description: String(b.description ?? ''),
        buttonText: String(b.button_text ?? ''),
        image: String(b.image ?? ''),
        active: Boolean(b.active),
        order: Number(b.sort_order ?? 99),
      });
      return { ok: true };
    } catch (err) { return fail(err); }
  }, [addBanner]);

  const apiUpdateBanner = useCallback(async (id: string, data: Record<string, unknown>): Promise<Res> => {
    try {
      await api.patch(`/campaigns/banners/${id}`, data);
      updateBanner(id, {
        placement: data.placement as BannerPlacement,
        subtitle:    data.subtitle    as string,
        title:       data.title       as string,
        description: data.description as string,
        buttonText:  data.buttonText  as string,
        image:       data.image       as string,
        active:      data.active      as boolean,
        order:       data.sortOrder   as number,
      });
      return { ok: true };
    } catch (err) { return fail(err); }
  }, [updateBanner]);

  const apiDeleteBanner = useCallback(async (id: string): Promise<Res> => {
    try {
      await api.delete(`/campaigns/banners/${id}`);
      deleteBanner(id);
      return { ok: true };
    } catch (err) { return fail(err); }
  }, [deleteBanner]);

  // ── Coupons ───────────────────────────────────────────────
  const apiAddCoupon = useCallback(async (data: Record<string, unknown>): Promise<Res> => {
    try {
      const c = await api.post<Record<string, unknown>>('/campaigns/coupons', data);
      addCoupon({
        code:         String(c.code),
        discountType: c.discount_type as 'percentage' | 'fixed',
        value:        Number(c.value),
        minSubtotal:  Number(c.min_subtotal ?? 0),
        usageLimit:   Number(c.usage_limit  ?? 0),
        expiresAt:    String(c.expires_at),
        active:       Boolean(c.active),
      });
      return { ok: true };
    } catch (err) { return fail(err); }
  }, [addCoupon]);

  const apiUpdateCoupon = useCallback(async (id: string, data: Record<string, unknown>): Promise<Res> => {
    try {
      await api.patch(`/campaigns/coupons/${id}`, data);
      updateCoupon(id, { active: data.active as boolean });
      return { ok: true };
    } catch (err) { updateCoupon(id, { active: data.active as boolean }); return fail(err); }
  }, [updateCoupon]);

  const apiDeleteCoupon = useCallback(async (id: string): Promise<Res> => {
    try {
      await api.delete(`/campaigns/coupons/${id}`);
      deleteCoupon(id);
      return { ok: true };
    } catch (err) { return fail(err); }
  }, [deleteCoupon]);

  // ── Email campaigns ───────────────────────────────────────
  const apiSendEmailCampaign = useCallback(async (data: {
    segment: string; subject: string; body: string; recipientsCount: number;
  }): Promise<Res> => {
    try {
      await api.post('/campaigns/email', data);
      sendEmailCampaign(data);
      return { ok: true };
    } catch (err) { sendEmailCampaign(data); return fail(err); }
  }, [sendEmailCampaign]);

  const fetchCampaignAnalytics = useCallback(async () => {
    try {
      return await api.get<{
        couponStats: { code: string; used_count: number; usage_limit: number }[];
        emailStats: { total_campaigns: string; total_recipients: string };
      }>('/campaigns/analytics');
    } catch { return null; }
  }, []);

  // ── Reviews ───────────────────────────────────────────────
  const apiUpdateReviewStatus = useCallback(async (id: string, status: 'approved' | 'pending' | 'hidden'): Promise<Res> => {
    try {
      await api.patch(`/reviews/${id}/status`, { status });
      updateReviewStatus(id, status);
      return { ok: true };
    } catch (err) { updateReviewStatus(id, status); return fail(err); }
  }, [updateReviewStatus]);

  const apiReplyToReview = useCallback(async (id: string, reply: string): Promise<Res> => {
    try {
      await api.patch(`/reviews/${id}/reply`, { reply });
      replyToReview(id, reply);
      return { ok: true };
    } catch (err) { replyToReview(id, reply); return fail(err); }
  }, [replyToReview]);

  const apiDeleteReview = useCallback(async (id: string): Promise<Res> => {
    try {
      await api.delete(`/reviews/${id}`);
      deleteReview(id);
      return { ok: true };
    } catch (err) { return fail(err); }
  }, [deleteReview]);

  // ── Payment methods ───────────────────────────────────────
  const apiTogglePaymentMethod = useCallback(async (id: 'credit' | 'paypal' | 'bank'): Promise<Res> => {
    try {
      await api.patch(`/payment-methods/${id}/toggle`, {});
      togglePaymentMethod(id);
      return { ok: true };
    } catch (err) { togglePaymentMethod(id); return fail(err); }
  }, [togglePaymentMethod]);

  // ── Site config ───────────────────────────────────────────
  // localUpdates  → applied to SiteConfigContext immediately
  // apiPayload    → sent to PUT /config (DB keys)
  const apiSaveConfig = useCallback(async (
    localUpdates: Parameters<typeof updateSettings>[0],
    apiPayload: Record<string, unknown>
  ): Promise<Res> => {
    try {
      await api.put('/config', apiPayload);
      updateSettings(localUpdates);
      return { ok: true };
    } catch (err) { updateSettings(localUpdates); return fail(err); }
  }, [updateSettings]);

  return {
    fetchAnalytics,
    apiCreateProduct, apiUpdateProduct, apiDeleteProduct, apiUpdateStock,
    apiUpdateOrderStatus, apiUpdateOrderNote, apiMarkAllRead,
    apiAddBanner, apiUpdateBanner, apiDeleteBanner,
    apiAddCoupon, apiUpdateCoupon, apiDeleteCoupon,
    apiSendEmailCampaign, fetchCampaignAnalytics,
    apiUpdateReviewStatus, apiReplyToReview, apiDeleteReview,
    apiTogglePaymentMethod,
    apiSaveConfig,
  };
}
