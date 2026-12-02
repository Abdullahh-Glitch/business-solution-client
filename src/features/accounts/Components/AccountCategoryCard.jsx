import {
  Users,
  Truck,
  UserRound,
  Wallet,
  HandCoins,
  Folder,
  Building2,
  Banknote,
  Landmark,
  ChartNoAxesCombined,
  Warehouse,
  ShoppingCart,
  Receipt,
} from "lucide-react";

const icons = {
  users: Users,
  truck: Truck,
  "user-round": UserRound,
  wallet: Wallet,
  "hand-coins": HandCoins,
  folder: Folder,
  "building-2": Building2,
  banknote: Banknote,
  landmark: Landmark,
  "chart-no-axes-combined": ChartNoAxesCombined,
  warehouse: Warehouse,
  "shopping-cart": ShoppingCart,
  receipt: Receipt,
};

function AccountCategoryCard({ category, selected, onClick, compact = false }) {
  const Icon = icons[category.icon] || Folder;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`
      group shrink-0 rounded-lg border text-left transition-all duration-200
      ${
        selected
          ? "border-accent bg-accent-soft shadow-sm"
          : "border-border bg-surface hover:border-accent"
      }
      ${compact ? "w-auto px-3 py-2" : "w-full p-4"}
    `}
    >
      <div
        className={`flex items-center ${compact ? "gap-2" : "items-start gap-3"}`}
      >
        <div
          className={`
          flex shrink-0 items-center justify-center rounded-lg
          bg-accent-soft text-accent
          ${compact ? "h-7 w-7" : "h-11 w-11"}
        `}
        >
          <Icon size={compact ? 15 : 21} />
        </div>

        <div className="min-w-0">
          <h3
            className={`font-semibold text-primary ${compact ? "whitespace-nowrap text-xs" : "text-sm"}`}
          >
            {category.name}
          </h3>

          {!compact && (
            <p className="mt-1 text-xs leading-5 text-secondary">
              {category.description}
            </p>
          )}
        </div>
      </div>
    </button>
  );
}

export default AccountCategoryCard;
