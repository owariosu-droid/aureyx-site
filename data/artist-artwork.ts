/** Shared identity artwork; release covers remain part of the music catalog. */
export const artistArtwork = {
  iyune: { src: "/members/iyune-pink-profile.webp", position: "50% 38%", coverPosition: "50% 38%" },
  lyrlvst: { src: "/members/lyrlvst-face-profile.webp", position: "50% 50%", coverPosition: "50% 50%" },
};

export function artistImageStyle(slug: string) {
  const artwork = artistArtwork[slug as keyof typeof artistArtwork];
  return artwork ? { objectPosition: artwork.position, filter: "none" } : undefined;
}

export function artistCoverStyle(slug: string) {
  const artwork = artistArtwork[slug as keyof typeof artistArtwork];
  return artwork ? { objectPosition: artwork.coverPosition } : undefined;
}
