import {
  Users,
  Package,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';

import StatCard from '../../../components/ui/StatCard';
import Card from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import DataTable from '../../../components/ui/DataTable';
import Button from '../../../components/ui/Button';

const DashboardPage = () => {
  const recentTransactions = [
    {
      id: 1,
      invoice: 'INV-001',
      customer: 'Ali Ahmed',
      date: '17 Nov 2026',
      amount: 12500,
      status: 'Paid',
    },
    {
      id: 2,
      invoice: 'INV-002',
      customer: 'Usman Khan',
      date: '17 Nov 2026',
      amount: 8500,
      status: 'Pending',
    },
    {
      id: 3,
      invoice: 'INV-003',
      customer: 'Hassan Ali',
      date: '16 Nov 2026',
      amount: 15000,
      status: 'Paid',
    },
  ];

  const columns = [
    {
      key: 'invoice',
      header: 'Invoice',
    },
    {
      key: 'customer',
      header: 'Customer',
    },
    {
      key: 'date',
      header: 'Date',
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => `Rs. ${row.amount.toLocaleString()}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          variant={row.status === 'Paid' ? 'success' : 'warning'}
          dot
        >
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-primary sm:text-2xl">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-secondary">
            Here's an overview of your business.
          </p>
        </div>

        <Button>
          New Transaction
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Sales"
          value="Rs. 125,000"
          trend="+12.5%"
          description="compared to last month"
          icon={TrendingUp}
        />

        <StatCard
          title="Total Customers"
          value="248"
          description="Registered customers"
          icon={Users}
        />

        <StatCard
          title="Total Products"
          value="150"
          description="Products in inventory"
          icon={Package}
        />

        <StatCard
          title="Purchases"
          value="Rs. 85,000"
          description="This month"
          icon={ShoppingCart}
        />
      </div>

      {/* Recent transactions */}
      <Card
        title="Recent Transactions"
        description="A quick look at your latest sales."
        padding={false}
        action={
          <Button variant="outline" size="sm">
            View All
          </Button>
        }
      >
        <DataTable
          columns={columns}
          data={recentTransactions}
          rowKey="id"
        />
      </Card>

    </div>
  );
};

export default DashboardPage;