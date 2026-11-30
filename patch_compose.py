import re

path = "/opt/cloud-release-platform/docker-compose.yml"
with open(path, "r") as f:
    content = f.read()

pattern = r"""    build:
      context: \.
      dockerfile: docker/Dockerfile"""

content = re.sub(pattern, "    image: bluegreen-app:latest", content)

with open(path, "w") as f:
    f.write(content)

print("Updated docker-compose.yml on EC2")
