import type { Metadata } from "next";
import { SabbathSchoolReader } from "@/components/SabbathSchoolReader";
import { getInitialSabbathSchoolSnapshot } from "@/lib/sabbathSchool";

export const metadata: Metadata = {
  title: "Sabbath School Weekly Lessons",
  description:
    "Read the live Seventh-day Adventist weekly Sabbath School Bible Study Guide (InVerse for Young Adults and Standard Adult editions) streamed directly from sabbath.school.",
};

export const dynamic = "force-dynamic";

export default async function SabbathSchoolPage() {
  const initial = await getInitialSabbathSchoolSnapshot("inverse");
  return <SabbathSchoolReader initial={initial} />;
}
