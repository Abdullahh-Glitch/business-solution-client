import { useState } from "react";
import {
  Plus,
  Search,
  RotateCcw,
  Package,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import Card from "../../../components/ui/Card";
import EmptyState from "../../../components/ui/EmptyState";

import ProductStats from "../Components/ProductStats";
import ProductsTable from "../Components/ProductsTable";
import ProductModal from "../Components/ProductModal";

import useProducts from "../hooks/useProducts";
import useProductCategories from "../hooks/useProductCategories";
import useCreateProduct from "../hooks/useCreateProduct";
import useUpdateProduct from "../hooks/useUpdateProduct";

const PAGE_SIZE = 8;

const ProductsPage = () => {
  // Filters and pagination
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Fetch products
  const productsQuery = useProducts({
    page: currentPage,
    limit: PAGE_SIZE,
    search,
    categoryId: categoryFilter,
    type: typeFilter,
  });

  // Fetch categories
  const categoriesQuery = useProductCategories();

  // Mutations
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();

  // API response data
  const products = productsQuery.data?.data ?? [];

  const pagination = productsQuery.data?.pagination ?? {
    page: currentPage,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  };

  const stats = productsQuery.data?.stats ?? {};

  const categoriesResponse = categoriesQuery.data;
  const categories = Array.isArray(categoriesResponse)
    ? categoriesResponse
    : (categoriesResponse?.data ?? []);

  const isSaving =
    createProductMutation.isPending || updateProductMutation.isPending;

  const loading = productsQuery.isLoading || categoriesQuery.isLoading;

  const error = productsQuery.error || categoriesQuery.error;

  const totalPages = pagination.totalPages || 1;
  const totalProducts = pagination.total || 0;

  // Modal handlers
  const handleOpenAdd = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  // Create / update
  const handleSaveProduct = async (data) => {
    if (selectedProduct) {
      await updateProductMutation.mutateAsync({
        id: selectedProduct.id,
        productData: data,
      });
    } else {
      await createProductMutation.mutateAsync(data);
    }

    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  // Filter handlers
  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (value) => {
    setCategoryFilter(value);
    setCurrentPage(1);
  };

  const handleTypeChange = (value) => {
    setTypeFilter(value);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setCategoryFilter("");
    setTypeFilter("all");
    setCurrentPage(1);
  };

  const handleRetry = () => {
    productsQuery.refetch();
    categoriesQuery.refetch();
  };

  const hasActiveFilters = Boolean(
    search || categoryFilter || typeFilter !== "all",
  );

  const startIndex =
    totalProducts === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;

  const endIndex = Math.min(currentPage * PAGE_SIZE, totalProducts);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-primary">
            Products
          </h1>

          <p className="mt-1 text-sm text-secondary">
            Manage your products, pricing and inventory settings.
          </p>
        </div>

        <Button onClick={handleOpenAdd}>
          <Plus size={17} />
          Add Product
        </Button>
      </div>

      {/* Overview */}
      <ProductStats stats={stats} />

      {/* Products Workspace */}
      <Card
        title="All Products"
        description={`${totalProducts.toLocaleString("en-PK")} products found`}
        padding={false}
      >
        <div className="space-y-4 p-5">
          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_220px_190px_auto]">
            <Input
              leftIcon={Search}
              placeholder="Search by name, SKU or category..."
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
            />

            <Select
              value={categoryFilter}
              onChange={(event) => handleCategoryChange(event.target.value)}
            >
              <option value="">All Categories</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>

            <Select
              value={typeFilter}
              onChange={(event) => handleTypeChange(event.target.value)}
            >
              <option value="all">All Types</option>
              <option value="regular">Regular Products</option>
              <option value="service">Service Products</option>
            </Select>

            <Button
              variant="secondary"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters}
            >
              <RotateCcw size={15} />
              Clear
            </Button>
          </div>

          {/* Loading / Error / Empty / Table */}
          {error ? (
            <EmptyState
              icon={Package}
              title="Unable to load products"
              description={
                error.message ||
                "Something went wrong while loading products. Please try again."
              }
              action={
                <Button variant="secondary" onClick={handleRetry}>
                  <RotateCcw size={15} />
                  Try Again
                </Button>
              }
            />
          ) : !loading && products.length === 0 ? (
            <EmptyState
              icon={Package}
              title={
                stats.totalProducts === 0
                  ? "No products added yet"
                  : "No matching products"
              }
              description={
                stats.totalProducts === 0
                  ? "Start by adding your first product to the inventory."
                  : "Try changing your search or filters."
              }
              action={
                stats.totalProducts === 0 ? (
                  <Button onClick={handleOpenAdd}>
                    <Plus size={16} />
                    Add Product
                  </Button>
                ) : (
                  <Button variant="secondary" onClick={handleClearFilters}>
                    Clear Filters
                  </Button>
                )
              }
            />
          ) : (
            <ProductsTable
              products={products}
              loading={productsQuery.isFetching}
              onEdit={handleOpenEdit}
            />
          )}

          {/* Pagination */}
          {!error && totalProducts > 0 && (
            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-secondary">
                Showing {startIndex.toLocaleString("en-PK")}
                {" – "}
                {endIndex.toLocaleString("en-PK")}
                {" of "}
                {totalProducts.toLocaleString("en-PK")} products
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentPage === 1 || productsQuery.isFetching}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                >
                  <ChevronLeft size={15} />
                  Previous
                </Button>

                <span className="min-w-16 text-center text-xs font-medium text-primary">
                  Page {currentPage} of {totalPages}
                </span>

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={
                    currentPage >= totalPages || productsQuery.isFetching
                  }
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                >
                  Next
                  <ChevronRight size={15} />
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Add / Edit Modal */}
      <ProductModal
        open={isModalOpen}
        onClose={handleCloseModal}
        product={selectedProduct}
        categories={categories}
        onSubmit={handleSaveProduct}
        isSaving={isSaving}
      />
    </div>
  );
};

export default ProductsPage;
