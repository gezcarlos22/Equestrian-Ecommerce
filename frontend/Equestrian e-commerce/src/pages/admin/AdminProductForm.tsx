import { useState } from "react";
import { Check, ImagePlus, Trash2, X } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useProducts } from "../../context/ProductsContext";
import type { Product } from "../../data/products";

const CATEGORIES: Product["category"][] = [
  "Horse Equipment",
  "Rider Gear",
  "Horse Care",
  "Riding Apparel",
];

const PRODUCT_TYPES: Product["productType"][] = [
  "Helmets",
  "Footwear",
  "Gloves",
  "Accessories",
];

const PRESET_IMAGES = [
  { label: "Helmet", src: "/prod-png.png" },
  { label: "Riding Gear", src: "/prod-img.jpg" },
  { label: "Saddle", src: "/categ1.jpg" },
  { label: "Show Jacket", src: "/categ2.jpg" },
  { label: "Grooming", src: "/categ3.jpg" },
  { label: "Saddle Pad", src: "/categ4.jpg" },
  { label: "Boots", src: "/banerShop.jpg" },
  { label: "Bridle", src: "/review1.jpg" },
];

export default function AdminProductForm() {
  const { productId } = useParams<{ productId?: string }>();
  const isEditMode = Boolean(productId);
  const navigate = useNavigate();
  const { getProductByIdOrSlug } = useProducts();

  const existingProduct = productId ? getProductByIdOrSlug(productId) : undefined;

  if (isEditMode && !existingProduct) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl p-8 text-center shadow-xs">
        <h2 className="text-xl font-extrabold font-rubik text-[#232321] uppercase mb-2">
          Product Not Found
        </h2>
        <p className="text-sm text-neutral-600 mb-5">
          This product may have been removed.
        </p>
        <button
          type="button"
          onClick={() => navigate("/admin/products")}
          className="px-5 py-2.5 bg-[#232321] text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider cursor-pointer"
        >
          Back to All Products
        </button>
      </div>
    );
  }

  return (
    <AdminProductFormContent
      key={existingProduct?.id ?? "new"}
      existingProduct={existingProduct}
      isEditMode={isEditMode}
    />
  );
}

function AdminProductFormContent({
  existingProduct,
  isEditMode,
}: {
  existingProduct?: Product;
  isEditMode: boolean;
}) {
  const navigate = useNavigate();
  const { addProduct, updateProduct, deleteProduct } = useProducts();

  const [name, setName] = useState(existingProduct?.name ?? "");
  const [description, setDescription] = useState(existingProduct?.description ?? "");
  const [category, setCategory] = useState<Product["category"]>(
    existingProduct?.category ?? "Rider Gear"
  );
  const [productType, setProductType] = useState<Product["productType"]>(
    existingProduct?.productType ?? "Helmets"
  );
  const [gender, setGender] = useState<Product["gender"]>(
    existingProduct?.gender ?? "Women"
  );
  const [badge, setBadge] = useState<Product["badge"]>(
    existingProduct?.badge ?? "New"
  );
  const [brand, setBrand] = useState(existingProduct?.brand ?? "Equinavia");
  const [sku, setSku] = useState(existingProduct?.sku ?? "EQ-3983");
  const [stock, setStock] = useState(
    existingProduct ? String(existingProduct.stock) : "15"
  );
  const [regularPrice, setRegularPrice] = useState(
    existingProduct?.regularPrice
      ? String(existingProduct.regularPrice)
      : existingProduct
      ? String(existingProduct.price)
      : "120"
  );
  const [salePrice, setSalePrice] = useState(
    existingProduct ? String(existingProduct.price) : "95.50"
  );
  const [tags, setTags] = useState<string[]>(
    existingProduct?.tags ?? ["Equestrian", "Rider Gear"]
  );
  const [tagInput, setTagInput] = useState("");
  const [gallery, setGallery] = useState<string[]>(
    existingProduct?.images && existingProduct.images.length > 0
      ? existingProduct.images
      : ["/prod-png.png"]
  );
  const [error, setError] = useState("");

  const previewImage = gallery[0] ?? "/prod-png.png";

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    if (!tags.includes(trimmed)) {
      setTags((prev) => [...prev, trimmed]);
    }
    setTagInput("");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setGallery((prev) => [reader.result as string, ...prev]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPresetImage = (src: string) => {
    setGallery((prev) => {
      const without = prev.filter((item) => item !== src);
      return [src, ...without];
    });
  };

  const handleRemoveImage = (imgToRemove: string) => {
    setGallery((prev) => {
      const remaining = prev.filter((item) => item !== imgToRemove);
      return remaining.length > 0 ? remaining : ["/prod-png.png"];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(salePrice);
    const parsedRegular = Number(regularPrice);
    const parsedStock = Number(stock);

    if (!name.trim() || !description.trim()) {
      setError("Product name and description are required.");
      return;
    }

    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError("Please enter a valid price greater than 0.");
      return;
    }

    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      setError("Stock quantity must be 0 or greater.");
      return;
    }

    const payload = {
      name,
      shortDescription: description.slice(0, 80),
      description,
      price: parsedPrice,
      regularPrice: Number.isNaN(parsedRegular) ? parsedPrice : parsedRegular,
      badge,
      category,
      productType,
      gender,
      image: previewImage,
      images: gallery,
      stock: parsedStock,
      sku,
      brand,
      tags,
    };

    if (isEditMode && existingProduct) {
      updateProduct(existingProduct.id, payload);
    } else {
      addProduct(payload);
    }

    navigate("/admin/products");
  };

  const handleDelete = () => {
    if (!existingProduct) return;
    deleteProduct(existingProduct.id);
    navigate("/admin/products");
  };

  const inputClass =
    "w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-sm font-open-sans text-[#232321] bg-white focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors";

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321]">
          Product Details
        </h1>
        <p className="text-xs font-open-sans text-neutral-600 mt-0.5">
          Home &gt; All Products &gt; {isEditMode ? "Product Details" : "Add New Product"}
        </p>
      </div>

      {/* Main White Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-neutral-200/60"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Form Column */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div>
              <label className="block text-sm font-rubik font-bold text-[#232321] mb-1.5">
                Product Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                placeholder="Type name here"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-rubik font-bold text-[#232321] mb-1.5">
                Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setError("");
                }}
                placeholder="Type Description here"
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-rubik font-bold text-[#232321] mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Product["category"])}
                  className={inputClass}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-rubik font-bold text-[#232321] mb-1.5">
                  Product Type
                </label>
                <select
                  value={productType}
                  onChange={(e) =>
                    setProductType(e.target.value as Product["productType"])
                  }
                  className={inputClass}
                >
                  {PRODUCT_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-rubik font-bold text-[#232321] mb-1.5">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Type brand name here"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-rubik font-bold text-[#232321] mb-1.5">
                  Store Badge &amp; Gender
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={badge ?? ""}
                    onChange={(e) =>
                      setBadge(
                        e.target.value === ""
                          ? null
                          : (e.target.value as Product["badge"])
                      )
                    }
                    className={inputClass}
                  >
                    <option value="New">New</option>
                    <option value="Trending">Trending</option>
                    <option value="Sale">Sale</option>
                    <option value="">None</option>
                  </select>

                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Product["gender"])}
                    className={inputClass}
                  >
                    <option value="Women">Women</option>
                    <option value="Men">Men</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-rubik font-bold text-[#232321] mb-1.5">
                  SKU
                </label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="EQ-3983"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-rubik font-bold text-[#232321] mb-1.5">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-rubik font-bold text-[#232321] mb-1.5">
                  Regular Price ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={regularPrice}
                  onChange={(e) => setRegularPrice(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-rubik font-bold text-[#232321] mb-1.5">
                  Sale Price ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={salePrice}
                  onChange={(e) => {
                    setSalePrice(e.target.value);
                    setError("");
                  }}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-rubik font-bold text-[#232321] mb-1.5">
                Tag
              </label>
              <div className="border border-neutral-300 rounded-xl p-3 flex flex-col gap-3">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#232321] text-white rounded-full text-xs font-open-sans"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setTags((prev) => prev.filter((item) => item !== tag))
                        }
                        className="hover:text-neutral-300 cursor-pointer"
                        aria-label={`Remove tag ${tag}`}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="Add tag..."
                    className="flex-1 text-xs font-open-sans px-3 py-1.5 border border-neutral-200 rounded-lg focus:outline-none focus:border-black"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 rounded-lg text-xs font-rubik font-bold text-[#232321] cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Gallery Column */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Main Preview */}
            <div className="w-full aspect-square max-h-[340px] rounded-2xl bg-neutral-100 overflow-hidden border border-neutral-200 flex items-center justify-center">
              <img
                src={previewImage}
                alt={name || "Product preview"}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Product Gallery Upload */}
            <div>
              <h3 className="text-sm font-rubik font-bold text-[#232321] mb-2">
                Product Gallery
              </h3>
              <label className="border-2 border-dashed border-neutral-300 hover:border-[#4A69E2] rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors">
                <ImagePlus size={32} className="text-[#4A69E2] mb-2" />
                <span className="text-xs font-open-sans text-neutral-600">
                  Drop your image here, or <span className="text-[#4A69E2] font-bold">browse</span>
                </span>
                <span className="text-[11px] text-neutral-400 mt-1">
                  Jpeg, png are allowed
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {/* Quick Store Asset Picker */}
              <div className="mt-3">
                <p className="text-[11px] font-rubik font-bold uppercase tracking-wider text-neutral-500 mb-2">
                  Or pick from store assets
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.src}
                      type="button"
                      onClick={() => handleSelectPresetImage(preset.src)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-rubik font-bold border transition-colors cursor-pointer ${
                        previewImage === preset.src
                          ? "bg-[#4A69E2] text-white border-[#4A69E2]"
                          : "bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Uploaded Thumbnails List */}
            <div className="flex flex-col gap-2.5">
              {gallery.map((imgUrl, idx) => (
                <div
                  key={`${imgUrl.slice(0, 24)}-${idx}`}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-neutral-50 border border-neutral-200/70"
                >
                  <img
                    src={imgUrl}
                    alt={`Gallery item ${idx + 1}`}
                    className="w-11 h-11 rounded-lg object-cover bg-white shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-open-sans font-medium text-[#232321] truncate">
                      {idx === 0 ? "Primary product image" : `Product thumbnail ${idx + 1}`}
                    </p>
                    <div className="w-full h-1 rounded-full bg-neutral-200 mt-1.5 overflow-hidden">
                      <div className="w-full h-full bg-[#4A69E2]" />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(imgUrl)}
                    className="w-6 h-6 rounded-full bg-[#4A69E2] text-white flex items-center justify-center shrink-0 hover:bg-red-500 transition-colors cursor-pointer"
                    title="Click to remove image"
                  >
                    <Check size={13} />
                  </button>
                </div>
              ))}
            </div>

            {error && (
              <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 px-5 bg-[#232321] hover:bg-black text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                {isEditMode ? "UPDATE" : "ADD PRODUCT"}
              </button>

              {isEditMode && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="py-3 px-5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 size={14} />
                  <span>DELETE</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate("/admin/products")}
                className="py-3 px-5 bg-white hover:bg-neutral-100 text-[#232321] border border-neutral-400 rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
