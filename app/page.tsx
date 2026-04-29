import Hero from "./(componentes)/hero";
import Projects from "./(componentes)/projects";

export default function Home() {
  return (
    <main className="w-full min-h-screen bg-black">
      <Hero />
      <Projects />
    </main>
  );
}
