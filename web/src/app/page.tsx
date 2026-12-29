import RegressionPlayground from "@/components/RegressionPlayground";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto flex w-full max-w-6xl flex-col px-4 py-10 sm:px-8">
        <RegressionPlayground />
      </main>
    </div>
  );
}
