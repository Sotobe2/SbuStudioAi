import json

class AIEngine:

    def analyze_prompt(self, prompt):

        prompt = prompt.lower()

        project = {
            "name": "New Project",
            "type": "website",
            "frontend": "html",
            "backend": "python",
            "database": "sqlite",
            "features": []
        }

        if "restaurant" in prompt:
            project["name"] = "Restaurant Website"
            project["features"] = [
                "Homepage",
                "Menu",
                "Reservations",
                "Gallery",
                "Contact"
            ]

        elif "hospital" in prompt:

            project["name"] = "Hospital Management"

            project["backend"] = "python"

            project["database"] = "postgresql"

            project["features"] = [

                "Patients",

                "Doctors",

                "Appointments",

                "Billing"

            ]

        elif "courier" in prompt:

            project["name"] = "Courier System"

            project["features"] = [

                "Tracking",

                "Drivers",

                "Deliveries",

                "Customers"

            ]

        return project