// filepath: /opt/lampp/htdocs/Rpos/Retail-POS-system/frontend/src/components/ProductCard.tsx
import Image from 'next/image';
import Link from 'next/link';

interface ProductCardProps {
  id: number;
  name: string;
  imageUrl: string;
  price: string;
  category: string;
}

export default function ProductCard({ id, name, imageUrl, price, category }: ProductCardProps) {
  return (
    <Link href={`/products/${id}`} className="group block overflow-hidden rounded-lg border border-border hover:shadow-md transition-shadow duration-300">
      <div className="relative h-64 w-full overflow-hidden">
        <Image
          src={imageUrl}
          alt={name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="transition-transform duration-500 ease-in-out group-hover:scale-105 object-cover"
        />
      </div>
      <div className="p-4 bg-background">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{category}</p>
        <h3 className="text-base font-medium text-foreground mb-1 truncate group-hover:text-primary">{name}</h3>
        <p className="text-sm font-semibold text-foreground">{price}</p>
      </div>
    </Link>
  );
}
