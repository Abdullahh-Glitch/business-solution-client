
import Modal from '../../../components/ui/Modal';
import ProductForm from './ProductForm';

const ProductModal = ({
  open,
  onClose,
  product = null,
  categories = [],
  onSubmit,
  isSaving = false,
}) => {
  const isEditing = Boolean(product?.id);

  const categoryOptions = categories.map((category) => ({
    value: category.id,
    label: category.name,
  }));

  const handleSubmit = async (data) => {
    await onSubmit?.(data);
  };

  return (
    <Modal
      open={open}
      onClose={isSaving ? undefined : onClose}
      title={isEditing ? 'Edit Product' : 'Add New Product'}
      description={
        isEditing
          ? 'Update the product information and settings.'
          : 'Add a new product to your inventory.'
      }
      size="lg"
      closeOnOverlay={!isSaving}
    >
      <ProductForm
        key={product?.id ?? 'new-product'}
        initialValues={product}
        dropdownOptions={{
          categories: categoryOptions,
        }}
        onSubmit={handleSubmit}
        isSaving={isSaving}
      />
    </Modal>
  );
};

export default ProductModal;
