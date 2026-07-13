from abc import ABC, abstractmethod

class Plugin(ABC):

    @abstractmethod
    def generate(self, project):
        pass