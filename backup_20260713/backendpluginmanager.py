class PluginManager:

    def __init__(self):

        self.plugins=[]

    def register(self,plugin):

        self.plugins.append(plugin)

    def execute(self,project):

        for plugin in self.plugins:

            plugin.generate(project)