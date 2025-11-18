import os
import re

def create_files_from_code(input_file='code.txt'):
    """
    Create multiple files from a single code.txt containing multiple files
    """
    with open(input_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Split content by file comments
    file_sections = re.split(r'//\s*src/', content)
    
    for section in file_sections[1:]:  # Skip the first empty section
        # Extract file path and content
        path_match = re.match(r'(.*?\.js)\n', section)
        if path_match:
            file_path = path_match.group(1)
            file_content = section[len(file_path):].strip()
            
            # Convert src/ to app/
            new_path = 'app/' + file_path
            
            # Create directory if it doesn't exist
            directory = os.path.dirname(new_path)
            if directory and not os.path.exists(directory):
                os.makedirs(directory)
                print(f"📁 Created directory: {directory}")
            
            # Write the file content
            with open(new_path, 'w', encoding='utf-8') as f:
                f.write(file_content)
            print(f"✅ Created: {new_path}")

def main():
    """
    Main function to process multiple files from code.txt
    """
    input_file = 'code.txt'
    
    if not os.path.exists(input_file):
        print(f"❌ Error: File '{input_file}' not found!")
        return
    
    print(f"📖 Processing: {input_file}")
    create_files_from_code(input_file)
    print("🎉 All files created successfully!")

if __name__ == '__main__':
    main()