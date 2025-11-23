import BrowseCourses from "./courses/page";


export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center text-black font-sans dark:bg-white">
      {/* Let's build something amazing together! */}
      <BrowseCourses />
    </div>
  );
}
