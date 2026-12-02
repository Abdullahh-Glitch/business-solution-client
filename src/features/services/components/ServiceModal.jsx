
import { LoaderCircle, AlertCircle } from 'lucide-react';

import Modal from '../../../components/ui/Modal';
import ServiceForm from './ServiceForm';

import useProducts from '../../products/hooks/useProducts';
import useService from '../hooks/useService';

const ServiceModal = ({
  open,
  onClose,
  service = null,
  onSubmit,
  isSaving = false,
}) => {
  const isEditing = Boolean(service?.id);

  // Fetch products eligible for use in services.
  const {
    data: productsResponse,
    isLoading: productsLoading,
    isError: productsError,
  } = useProducts({
    page: 1,
    limit: 100,
    type: 'service',
  });

  // Fetch complete service details when editing.
  const {
    data: serviceDetails,
    isLoading: serviceLoading,
    isError: serviceError,
  } = useService(isEditing ? service.id : null);

  const products = productsResponse?.data || [];

  const initialValues = isEditing ? serviceDetails : null;

  const handleSubmit = async (data) => {
    await onSubmit?.(data);
  };

  const isLoading = productsLoading || (isEditing && serviceLoading);

  const hasError = productsError || (isEditing && serviceError);

  return (
    <Modal
      open={open}
      onClose={isSaving ? undefined : onClose}
      title={isEditing ? 'Edit Service' : 'Add New Service'}
      description={
        isEditing
          ? 'Update service information and its required products.'
          : 'Create a service and specify the products used to perform it.'
      }
      size="lg"
      closeOnOverlay={!isSaving}
    >
      {isLoading ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3">
          <LoaderCircle size={28} className="animate-spin text-accent" />
          <p className="text-sm text-secondary">
            {isEditing
              ? 'Loading service information...'
              : 'Loading service products...'}
          </p>
        </div>
      ) : hasError ? (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
          <AlertCircle size={28} className="text-danger" />

          <p className="text-sm font-medium text-primary">
            Unable to load service information.
          </p>

          <p className="text-xs text-secondary">
            Please close this window and try again.
          </p>
        </div>
      ) : (
        <ServiceForm
          key={service?.id ?? 'new-service'}
          initialValues={initialValues}
          products={products}
          productsLoading={productsLoading}
          onSubmit={handleSubmit}
          isSaving={isSaving}
        />
      )}
    </Modal>
  );
};

export default ServiceModal;
