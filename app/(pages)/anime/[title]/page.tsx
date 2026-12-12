import {AddToSchedulerComponent} from "@/components/AddToSchedulerComponent";
import SeriesBackground from "@/components/SeriesBackground";
import SeriesDescription from "@/components/SeriesDescription";
import SeriesMetadata from "@/components/SeriesMetadata";
import SeriesPoster from "@/components/SeriesPoster";
import TorrentTable from "@/components/TorrentTable/TorrentTable";
import { getAnimePage } from "@/lib/app/series";
import { notFound } from "next/navigation";

export default async function Page({
    params, 
    searchParams
  } : { 
    params: Promise<{ title: string }>, 
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
  } ) {

  const ab_title = (await params).title;
  const filters = await searchParams;
  const ab_id = Number(filters.id);
  
  const anime_data = await getAnimePage(ab_title, ab_id);

  if (!anime_data) notFound();

  return (

      <>
        <SeriesBackground imgUrl={anime_data?.Image || ""}/>

        <main className="container flex flex-col w-80 sm:w-full mx-auto sm:items-start sm:mx-auto mb-10">
          <div className="flex flex-col sm:flex-row gap-5 sm:gap-18 mt-28 ">

            <div className="mt-5 sm:px-2 md:px-4">
              <SeriesPoster posterURL={anime_data?.Image || ""} />
            </div>

            <div className="flex flex-col justify-between space-y-5 sm:mt-24 ">
              <div>
                <h1 className="text-lg font-extrabold leading-none text-gray-700 sm:text-white sm:text-4xl lg:text-5xl dark:text-white drop-shadow-md">
                  {anime_data?.SeriesName}
                </h1>
              </div>

              <AddToSchedulerComponent anime_data={anime_data}/>
            </div>
          </div>


          <div className="flex flex-col sm:w-full lg:flex-row lg:gap-4 sm:gap-2">
            <div className="mt-8 sm:min-w-full lg:min-w-[230px]">
              {<SeriesMetadata series={anime_data}/>}
            </div>

            <div className="flex flex-col w-full ms-0 lg:ms-5 ">
                {<SeriesDescription description={anime_data? anime_data.Description : ""}/>}
                {<TorrentTable torrent_data={anime_data? anime_data.Torrents : []} isOngoing={anime_data? anime_data.Ongoing : false}/>}
            </div>
          </div>
        </main>
      </>
  );
}