// Vercel Blob storage: the right choice when the API itself runs on Vercel, because a serverless
// function has no persistent disk. Files are public URLs on *.public.blob.vercel-storage.com.
// Needs BLOB_READ_WRITE_TOKEN (Vercel adds it automatically when a Blob store is connected to the project).
// NOTE: not exercised by the automated tests (needs a real store) - try one upload after deploying.
export async function createVercelBlobStorage({ token }) {
  const { put, del, list } = await import('@vercel/blob')
  return {
    name: 'vercel-blob',
    async put({ key, buffer, mimeType }) {
      const blob = await put(key, buffer, {
        access: 'public',
        contentType: mimeType,
        addRandomSuffix: false, // key is already a random UUID
        cacheControlMaxAge: 31536000,
        token,
      })
      return { url: blob.url }
    },
    async remove(key) {
      const { blobs } = await list({ prefix: key, limit: 5, token })
      const urls = blobs.filter((b) => b.pathname === key).map((b) => b.url)
      if (urls.length) await del(urls, { token })
    },
  }
}
