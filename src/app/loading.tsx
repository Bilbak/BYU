export default function Loading() {
  return (
    <section className="container-xl py-24 md:py-32">
      <div className="max-w-3xl space-y-6 animate-pulse">
        <div className="h-4 w-32 bg-elev rounded" />
        <div className="h-14 w-3/4 bg-elev rounded" />
        <div className="h-14 w-2/3 bg-elev rounded" />
        <div className="h-6 w-1/2 bg-elev rounded mt-6" />
        <div className="h-32 bg-elev rounded-byu mt-10" />
      </div>
    </section>
  );
}
