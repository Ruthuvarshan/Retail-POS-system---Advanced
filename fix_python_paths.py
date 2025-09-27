#!/usr/bin/env python3
"""
Helper script to fix Python path issues for the Retail POS AI Module
This script updates the configuration to use the correct Python paths for Windows.
"""
import json
import os
import sys
from pathlib import Path

def main():
    # Get the current Python executable path
    python_path = sys.executable
    
    # Get the base directory (assuming script is in root of project)
    base_path = os.path.abspath(os.path.dirname(__file__))
    
    # Create the config directory if it doesn't exist
    config_dir = os.path.join(base_path, "config")
    if not os.path.exists(config_dir):
        os.makedirs(config_dir)
    
    # Create the configuration
    config = {
        "python_interpreter": python_path,
        "base_path": base_path,
        "ai_module_path": os.path.join(base_path, "Retail-POS-system", "ai_module")
    }
    
    # Windows paths need double backslashes for PHP
    config = {k: v.replace("\\", "\\\\") for k, v in config.items()}
    
    # Write the configuration file
    config_path = os.path.join(base_path, "Retail-POS-system", "config", "python_paths.json")
    with open(config_path, "w") as f:
        json.dump(config, f, indent=4)
    
    print(f"Configuration written to {config_path}")
    print(f"Python interpreter: {python_path}")
    print("Setup complete! The PHP code should now be able to find your Python interpreter.")

if __name__ == "__main__":
    main()
