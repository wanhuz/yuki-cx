import SeriesBackgroundPlaceholder from "@/components/SeriesBackgroundPlaceholder";

const Bar = ({ className = "" }: { className?: string }) => (
    <div className={`bg-gray-300 dark:bg-gray-700 animate-pulse rounded ${className}`}></div>
);

// text-sm lines are 20px tall, so each row is h-5 with a slightly shorter bar inside
const Line = ({ w }: { w: string }) => (
    <div className="h-5 flex items-center">
        <Bar className={`h-3.5 ${w}`} />
    </div>
);

export default function Loading() {
    return (
        <>
            <SeriesBackgroundPlaceholder />

            <main className="container flex flex-col w-80 sm:w-full mx-auto sm:items-start sm:mx-auto mb-10">
                <div className="flex flex-col sm:flex-row gap-5 sm:gap-18 mt-28 ">

                    {/* SeriesPoster */}
                    <div className="mt-5 sm:px-2 md:px-4">
                        <div className="w-[230px] h-[320px] border-2 border-white bg-gray-300 dark:bg-gray-700 animate-pulse"></div>
                    </div>

                    <div className="flex flex-col justify-between space-y-5 sm:mt-24 ">
                        {/* Title */}
                        <div className="flex flex-col gap-2">
                            <Bar className="h-5 w-24 sm:h-12 sm:w-80 md:w-[800px]" />
                        </div>

                        {/* AddToSchedulerComponent */}
                        <div className="flex flex-row space-x-3 font-bold ">

                        </div>
                    </div>
                </div>

                <div className="flex flex-col sm:w-full lg:flex-row lg:gap-4 sm:gap-2">

                    {/* SeriesMetadata */}
                    <div className="mt-8 sm:min-w-full lg:min-w-[230px]">
                        <div className="sm:max-w-64 overflow-hidden flex flex-col sm:flex-row sm:min-w-full sm:px-4 lg:flex-col md:min-w-auto gap-4">

                            <div className="w-full sm:flex-1 lg:flex-none lg:w-full">
                                <b>Alternative Title</b>
                                <hr></hr>
                                <div className="mt-3">
                                    <Line w="w-1/2" />
                                    <Line w="w-3/4" />
                                </div>
                            </div>

                            <div className="w-full sm:flex-1 lg:flex-none lg:w-full">
                                <b>Information</b>
                                <hr></hr>
                                <div className="mt-3 flex flex-col gap-1">
                                    <Line w="w-1/2" />
                                    <Line w="w-2/3" />
                                    <Line w="w-3/4" />
                                    <Line w="w-2/3" />
                                    <Line w="w-3/4" />
                                    <Line w="w-full" />
                                </div>
                            </div>

                            <div className="w-full sm:flex-1 lg:flex-none lg:w-full">
                                <b>Resources</b>
                                <hr></hr>
                                <div className="mt-3 flex flex-col gap-1">
                                    <Line w="w-full" />
                                    <Line w="w-3/4" />
                                    <Line w="w-1/2" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col w-full ms-0 lg:ms-5 ">

                        {/* SeriesDescription: same wrapper, heading and span spacing */}
                        <div className="flex flex-col mt-8 sm:px-4 lg:px-4">
                            <b>Synopsis</b>
                            <hr></hr>
                            <div className="mt-3 flex flex-col">
                                <Line w="w-full" />
                                <Line w="w-full" />
                                <Line w="w-full" />
                                <Line w="w-full" />
                                <Line w="w-2/3" />
                            </div>
                        </div>

                        {/* TorrentTable: same wrapper, heading and table margin */}
                        <div className="flex flex-col mt-10 sm:px-4 lg:px-4">
                            <b>Downloads</b>
                            <hr />
                            {/* Header row: py-3 + text-xs (16px line) = 40px */}
                            <div className="mt-3 h-10 w-full rounded-t bg-gray-400 dark:bg-gray-600 animate-pulse"></div>
                            <div className="flex flex-col gap-px mt-px">
                                <Bar className="h-12 w-full rounded-none" />
                                <Bar className="h-12 w-full rounded-none" />
                                <Bar className="h-12 w-full rounded-none" />
                                <Bar className="h-12 w-full rounded-none" />
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}