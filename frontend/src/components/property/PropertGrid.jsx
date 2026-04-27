import PropertyCard from "@/components/common/PropertyCard";
import { CardSkeleton } from "@/components/common/Skeleton";
import EmptyState from "@/components/common/EmptyState";
import { Link } from "react-router-dom";

export default function PropertyGrid({ properties, isLoading, error }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-center py-10" style={{ color: "var(--error)" }}>
        Failed to load properties. Please try again.
      </p>
    );
  }

  if (!properties?.length) {
    return (
      <EmptyState
        icon="🏢"
        title="No properties listed yet"
        description="Be the first to tokenize a property!"
        action={
          <Link to="/list" className="text-sm no-underline" style={{ color: "var(--primary-light)" }}>
            List a Property →
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {properties.map((prop, i) => (
        <PropertyCard key={prop.propertyId} property={prop} index={i} />
      ))}
    </div>
  );
}