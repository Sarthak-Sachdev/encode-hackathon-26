import os

# Must run before app.config is imported: tests never call the real AI and use a throwaway DB.
os.environ["LLM_DISABLED"] = "1"
os.environ["DATABASE_URL"] = "sqlite:///./test.db"
