"use client";

import dynamic from "next/dynamic";
import Loader from "@/components/loader/Loader";

const CinematicExperience = dynamic(
  () => import("./CinematicExperience"),
  { ssr: false }
);

export default function Home() {
  return (
    <>
      <Loader />
      <CinematicExperience />
    </>
  );
}
