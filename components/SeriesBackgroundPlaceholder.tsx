export default function SeriesBackgroundPlaceholder() {
    return (
        <div className="-z-50 h-96 w-full absolute">
            <div className="relative h-full w-full bg-gray-300 dark:bg-gray-700 animate-pulse">
                <div className="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>
            </div>
        </div>
    );
}