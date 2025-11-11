const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

function responseToImageData(data: Record<string, string>) {
  return {
    id: data.id,
    title: data.title,
    url_viewer: data.url_viewer,
    url: data.url,
    display_url: data.display_url,
    width: Number(data.width),
    height: Number(data.height),
    size: Number(data.size),
    time: Number(data.time),
    expiration: Number(data.expiration),
  };
}

export async function uploadImageToImgbb(image: File) {
  const formData = new FormData();
  formData.append("image", image);
  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
    {
      method: "POST",
      body: formData,
    }
  );
  const data = await response.json();
  return responseToImageData(data.data);
}
