import Navbar from "@/components/shared/Navbar";

export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main id="main-content" className="pt-14">{children}</main>
    </>
  );
}
