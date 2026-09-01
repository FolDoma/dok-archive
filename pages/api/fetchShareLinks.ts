import type { NextApiRequest, NextApiResponse } from 'next';
import { getAllAlbums, getAllSharedLinks, init } from "@immich/sdk";

export default async function handler(
    req: NextApiRequest, res: NextApiResponse
) {
    try {
        init({ baseUrl: "https://dok-photos.fdma.dev/api", apiKey: process.env.API_KEY || "" });

        const sharedLinks = await getAllSharedLinks({});
        const albums = await getAllAlbums({});
        const albumsById = new Map(albums.map(album => [album.id, album]));

        const links = [];
        for (const link of sharedLinks) {
            const sharedAlbum = link.album;
            if (!sharedAlbum) continue;

            const album = albumsById.get(sharedAlbum.id) ?? sharedAlbum;
            if (
                link.description?.trim() === "!" ||
                album.description.trim() === "!"
            ) continue;

            links.push({
                title: album.albumName,
                previewImage: `https://dok-photos.fdma.dev/api/assets/${album.albumThumbnailAssetId}/thumbnail?key=${link.key}`,
                assetCount: album.assetCount,
                url: `https://dok-photos.fdma.dev/s/${link.slug}`,
                startDate: album?.startDate ? new Date(album.startDate) : new Date(0),
            });
        }

        res.status(200).json({ data: links.toSorted((a, b) => b.startDate.getTime() - a.startDate.getTime()) });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        res.status(500).json({ error: message });
    }
}
