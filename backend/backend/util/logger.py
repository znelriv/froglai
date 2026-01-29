import logging

from rich.logging import RichHandler

logger = logging.getLogger(__name__)
logger.addHandler(RichHandler())
