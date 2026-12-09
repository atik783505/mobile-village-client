"use client";

import { useState, useEffect } from "react";
import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";
import type { ProductData } from "@/types";
import { updateProduct } from "@/lib/actions/product";
import { friendlyError } from "@/lib/friendly-error";
import { getCategories } from "@/lib/api/product";
import { validateImageFile, IMAGE_ACCEPT_ATTR } from "@/lib/image-upload";
import { Plus, Trash2, Loader2, UploadCloud } from "lucide-react";

interface UpdateProductFormProps {
  product: ProductData;
}

export default function UpdateProductForm({ product }: UpdateProductFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    name: product.name || "",
    shortDescription: product.shortDescription || "",
    fullDescription: product.fullDescription || "",
    category: product.category || "",
    price: product.price ? product.price.toString() : "",
    discountPrice: product.discountPrice ? product.discountPrice.toString() : "",
    stock: product.stock !== undefined ? product.stock.toString() : "0",
    brand: product.brand || "",
    sku: product.sku || "",
  });
  const [images, setImages] = useState<string[]>(
    product.images && product.images.length > 0 ? product.images : [""]
  );
  const [flags, setFlags] = useState({
    isAvailable: product.isAvailable ?? true,
    isFeatured: !!product.isFeatured,
    isPreorder: !!product.isPreorder,
  });
  const [saleEndsAt, setSaleEndsAt] = useState(
    product.saleEndsAt ? String(product.saleEndsAt).slice(0, 16) : ""
  );
  const [categories, setCategories] = useState<string[]>([]);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  useEffect(() => {
    getCategories().then((cats) => setCategories(cats.map((c) => c.name))).catch(() => {});
  }, []);

  const handleImageUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const invalid = validateImageFile(file);
    if (invalid) { setErrorMessage(invalid); e.target.value = ""; return; }
    setUploadingIndex(index);
    setErrorMessage("");
    try {
      const body = new FormData();
      body.append("image", file);
      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
        { method: "POST", body }
      );
      const data = await response.json();
      if (data.success) {
        setImages((prev) => prev.map((v, i) => (i === index ? data.data.url : v)));
      } else {
        setErrorMessage(friendlyError(data.error?.message, "Image upload kora jayni. Abar try korun."));
      }
    } catch {
      setErrorMessage("Image upload failed. Please check your connection.");
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");

    try {
      // এখানে সরাসরি অবজেক্ট ডিফাইন করুন, কোনো ...product স্প্রেড করবেন না
      const payload = {
        name: formData.name,
        shortDescription: formData.shortDescription,
        fullDescription: formData.fullDescription,
        category: formData.category,
        price: parseFloat(formData.price),
        discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : null,
        stock: parseInt(formData.stock, 10),
        brand: formData.brand || null,
        sku: formData.sku,
        images: images.map((i) => i.trim()).filter(Boolean),
        isAvailable: flags.isAvailable,
        isFeatured: flags.isFeatured,
        isPreorder: flags.isPreorder,
        saleEndsAt: saleEndsAt ? new Date(saleEndsAt).toISOString() : null,
      };

      const res = await updateProduct(product.id!, payload);

      if (res.success) {
        router.push("/dashboard/admin/manage-product");
        router.refresh();
      } else {
        setErrorMessage(friendlyError(res.message, "Failed to update product."));
      }
    } catch (error) {
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Product</h1>

      {errorMessage && (
        <div className="mb-4 p-4 bg-rose-50 text-rose-600 text-sm rounded-xl">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              list="edit-product-categories"
              placeholder="Pick existing or type a new category"
              className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
            />
            <datalist id="edit-product-categories">
              {categories.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price (৳)</label>
            <input
              type="number"
              step="0.01"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Discount Price (৳)</label>
            <input
              type="number"
              step="0.01"
              name="discountPrice"
              value={formData.discountPrice}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
            <input
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
            <input
              type="text"
              name="sku"
              value={formData.sku}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
          <input
            type="text"
            name="shortDescription"
            value={formData.shortDescription}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Description</label>
          <textarea
            name="fullDescription"
            rows={4}
            value={formData.fullDescription}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>


        <div className="space-y-3 rounded-2xl border border-gray-100 bg-gray-50/50 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-900">Product Images</h2>
            <button type="button" onClick={() => setImages((prev) => [...prev, ""])}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100">
              <Plus className="h-3.5 w-3.5" /> Add Image
            </button>
          </div>
          {images.map((img, index) => (
            <div key={index} className="space-y-2 rounded-xl border border-gray-200 bg-white p-3">
              <div className="flex items-center gap-2">
                <input type="url" value={img} placeholder="Image URL or upload below"
                  onChange={(e) => setImages((prev) => prev.map((v, i) => (i === index ? e.target.value : v)))}
                  className="w-full px-3 py-2 border rounded-lg text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" />
                {images.length > 1 && (
                  <button type="button" aria-label={`Remove image ${index + 1}`}
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== index))}
                    className="shrink-0 rounded-lg p-2 text-rose-500 hover:bg-rose-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm transition hover:bg-gray-100">
                {uploadingIndex === index
                  ? <><Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" /> Uploading…</>
                  : <><UploadCloud className="h-3.5 w-3.5 text-emerald-600" /> Choose File</>}
                <input type="file" accept={IMAGE_ACCEPT_ATTR} className="hidden"
                  disabled={uploadingIndex === index}
                  onChange={(e) => handleImageUpload(index, e)} />
              </label>
              {img && <span className="ml-2 text-[10px] font-medium text-emerald-600">Linked ✓</span>}
            </div>
          ))}
        </div>

        <div className="space-y-3 rounded-2xl border border-gray-100 bg-gray-50/50 p-4">
          <h2 className="text-sm font-bold text-gray-900">Visibility &amp; Sale</h2>
          {([
            ['isAvailable', 'Available in shop', 'Uncheck to archive / hide this product'],
            ['isFeatured', 'Featured product', 'Show in featured sections'],
            ['isPreorder', 'Pre-order', 'Allow ordering before stock arrives'],
          ] as const).map(([name, label, hint]) => (
            <label key={name} className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" checked={flags[name]}
                onChange={(e) => setFlags((prev) => ({ ...prev, [name]: e.target.checked }))}
                className="mt-0.5 h-4 w-4 accent-emerald-600" />
              <span>
                <span className="block text-sm font-medium text-gray-800">{label}</span>
                <span className="block text-xs text-gray-400">{hint}</span>
              </span>
            </label>
          ))}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Sale Ends At (optional)</label>
            <input type="datetime-local" value={saleEndsAt}
              onChange={(e) => setSaleEndsAt(e.target.value)}
              className="w-full px-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" />
            <p className="mt-1 text-xs text-gray-400">Flash-sale countdown end. Clear it for no sale end.</p>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="ghost"
            onPress={() => router.back()}
            className="px-5 py-2.5 rounded-xl text-gray-600 hover:bg-gray-100"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isDisabled={loading}
            className="bg-emerald-600 text-white font-medium px-6 py-2.5 rounded-xl hover:bg-emerald-700 shadow-sm shadow-emerald-500/20"
          >
            Update Product
          </Button>
        </div>
      </form>
    </div>
  );
}