"""
Utilidades para manejo de archivos en disco local (sin dependencias externas)
"""
from fastapi import UploadFile
from typing import List, Optional, Dict
import uuid
from pathlib import Path

# Los archivos se guardan dentro del propio contenedor/carpeta del backend,
# que ya está montada como volumen, así que persisten automáticamente en el host.
BASE_STORAGE_DIR = Path(__file__).resolve().parent.parent.parent.parent / "storage_data"


class LocalStorage:
    """Manejo de archivos en disco local"""

    def __init__(self, base_dir: Path = BASE_STORAGE_DIR):
        self.base_dir = base_dir
        self.base_dir.mkdir(parents=True, exist_ok=True)

    def _resolve(self, file_path: str) -> Path:
        return self.base_dir / file_path

    async def save_uploaded_file(self, file: UploadFile, filename: Optional[str] = None, user_id: Optional[int] = None) -> str:
        """
        Guarda un archivo en disco local.
        Si se proporciona user_id, guarda en carpeta user_<user_id>/filename
        Returns: La ruta relativa del archivo (path/to/file.ext)
        """
        base_filename = filename or file.filename or f"uploaded_{uuid.uuid4()}"

        if user_id:
            dest_name = f"user_{user_id}/{base_filename}"
        else:
            dest_name = base_filename

        dest_path = self._resolve(dest_name)
        dest_path.parent.mkdir(parents=True, exist_ok=True)

        file_content = await file.read()
        dest_path.write_bytes(file_content)

        return dest_name

    async def save_uploaded_files(self, files: List[UploadFile], user_id: Optional[int] = None) -> List[str]:
        """Guarda múltiples archivos en disco local"""
        saved_paths = []
        for file in files:
            path = await self.save_uploaded_file(file, user_id=user_id)
            saved_paths.append(path)
        return saved_paths

    def delete_file(self, file_path: str) -> bool:
        """Elimina un archivo del disco local"""
        try:
            target = self._resolve(file_path)
            if target.exists():
                target.unlink()
            return True
        except Exception as e:
            print(f"Warning: Could not delete file {file_path}: {e}")
            return False

    def file_exists(self, file_path: str) -> bool:
        """Verifica si un archivo existe en disco local"""
        return self._resolve(file_path).exists()

    def get_file_info(self, file_path: str) -> Dict:
        """
        Obtiene información de un archivo local.
        Returns: Dict con filename, file_type, file_size_bytes, file_path, public_url
        """
        try:
            target = self._resolve(file_path)
            path_obj = Path(file_path)
            filename = path_obj.name
            file_type = path_obj.suffix.lower().replace(".", "")
            file_size = target.stat().st_size if target.exists() else 0

            return {
                "filename": filename,
                "file_type": file_type,
                "file_size_bytes": file_size,
                "file_path": file_path,
                "public_url": ""  # not served publicly; not consumed elsewhere in the app
            }
        except Exception as e:
            print(f"Warning: Could not get file info for {file_path}: {e}")
            return {}

    def download_file(self, file_path: str) -> bytes:
        """Lee un archivo desde disco local"""
        try:
            return self._resolve(file_path).read_bytes()
        except Exception as e:
            raise Exception(f"Error reading local file: {e}")


# Instancia global para reutilizar
storage = LocalStorage()
