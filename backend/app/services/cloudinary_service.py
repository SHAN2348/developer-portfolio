import cloudinary.uploader

from io import BytesIO
from starlette.concurrency import run_in_threadpool

from app.core import cloudinary_config


MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


async def upload_pdf(file, folder: str):
    file_content = await file.read(MAX_FILE_SIZE + 1)

    if not file_content:
        raise ValueError("The uploaded file is empty.")

    if len(file_content) > MAX_FILE_SIZE:
        raise ValueError("PDF file size must not exceed 10 MB.")

    if not file_content.startswith(b"%PDF-"):
        raise ValueError("Only valid PDF files are allowed.")

    pdf_file = BytesIO(file_content)
    pdf_file.name = file.filename or "document.pdf"

    result = await run_in_threadpool(
        cloudinary.uploader.upload,
        pdf_file,
        resource_type="raw",
        folder=folder,
        use_filename=True,
        unique_filename=True,
        overwrite=False
    )

    return {
        "public_id": result["public_id"],
        "secure_url": result["secure_url"],
        "format": result.get("format")
    }


async def delete_pdf(public_id: str):
    result = await run_in_threadpool(
        cloudinary.uploader.destroy,
        public_id,
        resource_type="raw"
    )

    return result.get("result") == "ok"


# add screenshots: one optional cover image per project.
ALLOWED_IMAGE_TYPES = {"jpeg", "png", "webp"}
MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB


def detect_image_type(content: bytes) -> str | None:
    if content.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    if content.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if len(content) >= 12 and content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        return "webp"
    return None


async def upload_image(file, folder: str):
    file_content = await file.read(MAX_IMAGE_SIZE + 1)

    if not file_content:
        raise ValueError("The uploaded file is empty.")

    if len(file_content) > MAX_IMAGE_SIZE:
        raise ValueError("Image size must not exceed 5 MB.")

    if detect_image_type(file_content) not in ALLOWED_IMAGE_TYPES:
        raise ValueError("Only JPG, PNG, or WebP images are allowed.")

    image_file = BytesIO(file_content)
    image_file.name = file.filename or "image"

    result = await run_in_threadpool(
        cloudinary.uploader.upload,
        image_file,
        resource_type="image",
        folder=folder,
        use_filename=True,
        unique_filename=True,
        overwrite=False
    )

    return {
        "public_id": result["public_id"],
        "secure_url": result["secure_url"]
    }


async def delete_image(public_id: str):
    result = await run_in_threadpool(
        cloudinary.uploader.destroy,
        public_id,
        resource_type="image"
    )

    return result.get("result") == "ok"