
import axiosInstance from '../../../services/axiosInstance';

export const getAccountCategories = async () => {
  const { data } = await axiosInstance.get('/accounts/categories');
  return data;
};

export const getCustomerCategories = async () => {
  const { data } = await axiosInstance.get(
    '/accounts/customer-categories'
  );
  return data;
};

export const getEmployeeCategories = async () => {
  const response = await axiosInstance.get(
    '/accounts/employee-categories'
  );

  return response.data;
};

export const getExpenseCategories = async () => {
  const response = await axiosInstance.get(
    '/accounts/expense-categories'
  );

  return response.data;
};

export const getAccounts = async ({
  categoryId,
  associatedCategoryId,
  search = '',
  page = 1,
  limit = 10,
}) => {
  const { data } = await axiosInstance.get('/accounts', {
    params: {
      categoryId,
      associatedCategoryId,
      search: search || undefined,
      page,
      limit,
    },
  });

  return data;
};

export const createAccount = async (accountData) => {
  const { data } = await axiosInstance.post('/accounts', accountData);
  return data;
};

export const updateAccount = async ({ id, accountData }) => {
  const { data } = await axiosInstance.patch(
    `/accounts/${id}`,
    accountData
  );

  return data;
};

export const getEmployees = async ({
  search = '',
  employeeCategoryId,
  page = 1,
  limit = 10,
}) => {
  const { data } = await axiosInstance.get('/employees', {
    params: {
      search: search || undefined,
      employeeCategoryId: employeeCategoryId || undefined,
      page,
      limit,
    },
  });

  return data;
};

export const createEmployee = async (employeeData) => {
  const { data } = await axiosInstance.post('/employees', employeeData);
  return data;
};

export const updateEmployee = async ({ id, employeeData }) => {
  const { data } = await axiosInstance.patch(
    `/employees/${id}`,
    employeeData
  );

  return data;
};

export const deleteEmployee = async (id) => {
  const { data } = await axiosInstance.delete(`/employees/${id}`);
  return data;
};
