// Shared by the upload button (browser) and the upload action (server).

/**
 * Largest image accepted. Vercel refuses any request over 4.5 MB, so the
 * limit stays under that everywhere.
 */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export const UPLOAD_SIZE_LABEL = "4 MB";

export const UPLOAD_TOO_LARGE = `That image is larger than ${UPLOAD_SIZE_LABEL}. Choose a smaller one.`;
