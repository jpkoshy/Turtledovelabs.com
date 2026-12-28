export function SectorPhoto({ id, className, eager = false }: { id: string; className: string; eager?: boolean }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}sectors/${id}.webp`}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={`object-cover ${className}`}
    />
  );
}
