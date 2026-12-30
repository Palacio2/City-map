/** The address of the copy for cards; the server answers with the photo itself when there is no copy. */
export const smallPhoto = (url: string | null | undefined): string | undefined =>
  url?.includes('/get-district-photo?') ? `${url}&size=small` : url ?? undefined;
