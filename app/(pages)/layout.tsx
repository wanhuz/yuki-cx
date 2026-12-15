import Footer from "@/components/Footer";
import Header from "@/components/Header";

export default function HomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-dvh flex flex-col">
      <Header isHomepage={false} />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}