import { search } from "@/lib/app/animebytes";
import { getABSettings } from "../api/settings";
import { Anime } from "../interface/anime";
import { ABAuth, ABGroup, ABSearchQueryParams } from "../interface/animebytes";
import { extractOngoingStatus } from "../util/animebytes";
import { SearchFiltersState } from "../interface/search-filter";

function matchScore(entry: ABGroup, query: string): number {
    const q = query.toLowerCase();
    const name = entry.SeriesName.toLowerCase();
    const full = (entry.FullName ?? "").toLowerCase();

    if (name === q) return 3;                          // exact title
    if (name.includes(q) || full.includes(q)) return 2; // title contains
    return 1;                                          // matched via alt title/summary/tags
}

export async function searchAnimePage(title: string, filters: SearchFiltersState): Promise<Anime[] | null> {
    const ab_settings = await getABSettings();

    const ab_auth = {
        username: ab_settings.ab_username,
        passkey: ab_settings.ab_key
    } as ABAuth;

    const ab_search_params = generateABParams(title, filters);

    console.log(filters);

    const results = (await search(ab_auth, ab_search_params)) ?? [];

    // Only re-rank when sorting by relevance; otherwise trust the API's order
    let ordered = results;

    if (filters.sort === "Relevance") {
        const dir = filters.direction === "Descending" ? 1 : -1;
        ordered = [...results].sort(
            (a, b) => dir * (matchScore(b, title) - matchScore(a, title))
        );
    }

    const anime_search_result: Anime[] = ordered.map((entry) => ({
        ID: entry.ID,
        SeriesName: entry.SeriesName,
        FullName: entry.FullName,
        Description: entry.Description,
        Image: entry.Image,
        Type: entry.GroupName,
        Aired: entry.Year,
        Ongoing: extractOngoingStatus(entry.Torrents?.[0]?.Property ?? "")
    } as Anime));

    return anime_search_result;
}

function generateABParams(title: string, filters: SearchFiltersState) : ABSearchQueryParams {

    const ab_search_params = {
        title: title,
        maxItem: Number(filters.count)
    } as ABSearchQueryParams;

    switch(filters.status) {
        case "Ongoing":
            ab_search_params.airing = 1;
            break;
        case "Finished":
            ab_search_params.airing = 0;
            break;
        default:
            ab_search_params.airing = -1;
            break;
    }

    switch (filters.type) {
        case "TV Series":
            ab_search_params.type = "TV_SERIES";
            break;
        case "Movie":
            ab_search_params.type = "MOVIE";
            break;
        case "Special":
            ab_search_params.type = "SPECIAL";
            break;
        default:
            ab_search_params.type = "DEFAULT";
            break;
    }

    switch (filters.sort) {
        case "Name":
            ab_search_params.sort = "name";
            break;
        case "Year":
            ab_search_params.sort = "year";
            break;
        case "Rating":
            ab_search_params.sort = "rating";
            break;
        case "Votes":
            ab_search_params.sort = "votes";
            break;
        default:
            ab_search_params.sort = "relevance";
            break;
    }

    switch (filters.direction) {
        case "Ascending":
            ab_search_params.way = "asc";
            break;
        case "Descending":
            ab_search_params.way = "desc";
            break;
        default:
            ab_search_params.way = "desc";
            break;
    }

    return ab_search_params;
}