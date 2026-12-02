
import { useState } from 'react';
import {
  Plus,
  Search,
  RotateCcw,
  Scissors,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';

import ServiceStats from '../components/ServiceStats';
import ServicesTable from '../components/ServicesTable';
import ServiceModal from '../components/ServiceModal';

import useServices from '../hooks/useServices';
import useCreateService from '../hooks/useCreateService';
import useUpdateService from '../hooks/useUpdateService';

const PAGE_SIZE = 8;

const ServicesPage = () => {
  // Search and pagination
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  // Fetch services
  const servicesQuery = useServices({
    page: currentPage,
    limit: PAGE_SIZE,
    search,
  });

  // Mutations
  const createServiceMutation = useCreateService();
  const updateServiceMutation = useUpdateService();

  // API response data
  const services = servicesQuery.data?.data ?? [];

  const pagination = servicesQuery.data?.pagination ?? {
    page: currentPage,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  };

  const stats = servicesQuery.data?.stats ?? {};

  const isSaving =
    createServiceMutation.isPending ||
    updateServiceMutation.isPending;

  const loading = servicesQuery.isLoading;
  const error = servicesQuery.error;

  const totalPages = pagination.totalPages || 1;
  const totalServices = pagination.total || 0;

  // Modal handlers
  const handleOpenAdd = () => {
    setSelectedService(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (service) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setSelectedService(null);
  };

  // Create / update
  const handleSaveService = async (data) => {
    if (selectedService) {
      await updateServiceMutation.mutateAsync({
        id: selectedService.id,
        serviceData: data,
      });
    } else {
      await createServiceMutation.mutateAsync(data);
    }

    setIsModalOpen(false);
    setSelectedService(null);
  };

  // Search handler
  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearch('');
    setCurrentPage(1);
  };

  const handleRetry = () => {
    servicesQuery.refetch();
  };

  const hasActiveFilters = Boolean(search);

  const startIndex =
    totalServices === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1;

  const endIndex = Math.min(
    currentPage * PAGE_SIZE,
    totalServices
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-primary">
            Services
          </h1>

          <p className="mt-1 text-sm text-secondary">
            Manage your services, pricing, duration and required products.
          </p>
        </div>

        <Button onClick={handleOpenAdd}>
          <Plus size={17} />
          Add Service
        </Button>
      </div>

      {/* Overview */}
      <ServiceStats stats={stats} />

      {/* Services Workspace */}
      <Card
        title="All Services"
        description={`${totalServices.toLocaleString('en-PK')} services found`}
        padding={false}
      >
        <div className="space-y-4 p-5">
          {/* Search */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(220px,1fr)_auto]">
            <Input
              leftIcon={Search}
              placeholder="Search by service name or description..."
              value={search}
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
            />

            <Button
              variant="secondary"
              onClick={handleClearSearch}
              disabled={!hasActiveFilters}
            >
              <RotateCcw size={15} />
              Clear
            </Button>
          </div>

          {/* Loading / Error / Empty / Table */}
          {error ? (
            <EmptyState
              icon={Scissors}
              title="Unable to load services"
              description={
                error.message ||
                'Something went wrong while loading services. Please try again.'
              }
              action={
                <Button variant="secondary" onClick={handleRetry}>
                  <RotateCcw size={15} />
                  Try Again
                </Button>
              }
            />
          ) : !loading && services.length === 0 ? (
            <EmptyState
              icon={Scissors}
              title={
                (stats.totalServices ?? 0) === 0
                  ? 'No services added yet'
                  : 'No matching services'
              }
              description={
                (stats.totalServices ?? 0) === 0
                  ? 'Start by adding your first service.'
                  : 'Try changing your search.'
              }
              action={
                (stats.totalServices ?? 0) === 0 ? (
                  <Button onClick={handleOpenAdd}>
                    <Plus size={16} />
                    Add Service
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    onClick={handleClearSearch}
                  >
                    Clear Search
                  </Button>
                )
              }
            />
          ) : (
            <ServicesTable
              services={services}
              loading={servicesQuery.isFetching}
              onEdit={handleOpenEdit}
            />
          )}

          {/* Pagination */}
          {!error && totalServices > 0 && (
            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-secondary">
                Showing {startIndex.toLocaleString('en-PK')}
                {' – '}
                {endIndex.toLocaleString('en-PK')}
                {' of '}
                {totalServices.toLocaleString('en-PK')} services
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={
                    currentPage === 1 ||
                    servicesQuery.isFetching
                  }
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.max(1, page - 1)
                    )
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
                    currentPage >= totalPages ||
                    servicesQuery.isFetching
                  }
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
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
      <ServiceModal
        open={isModalOpen}
        onClose={handleCloseModal}
        service={selectedService}
        onSubmit={handleSaveService}
        isSaving={isSaving}
      />
    </div>
  );
};

export default ServicesPage;
