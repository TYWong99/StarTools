'''Common math functions that are generally useful for all Tiling-related scripts.'''
import os
import toml


def _SearchMatchingPathWithSuffix(root_dir, suffix):
    """Helper function that loops over a dictionary and returns the first existing path with the given suffix
    The dictionary should come from root_dir.toml file
    """
    for key, path in root_dir.items():
        if key.endswith(suffix) and os.path.exists(path):
            return path
    return None;

def GetLevelRoot():
    root_dirs = toml.load("input/root_dir.toml")
    path = _SearchMatchingPathWithSuffix(root_dirs, "_ROOT")
    if path:
        return path
    raise Exception("Could not find your 'Levels' directory. Please update input/root_dir.toml")
    
        
def GetInputFolder():
    root_dirs = toml.load("input/root_dir.toml")
    path = _SearchMatchingPathWithSuffix(root_dirs, "_INPUT")
    if path:
        return path
    raise Exception("Could not find your 'Input' directory. Please update input/root_dir.toml")
        

def GetGfxFolder():
    root_dirs = toml.load("input/root_dir.toml")
    path = _SearchMatchingPathWithSuffix(root_dirs, "_INPUT")
    if path:
        return path
    raise Exception("Could not find your 'GFX' directory. Please update input/root_dir.toml")


def GetAllLevelFiles(ignore_folders = False):
    folder_location = GetLevelRoot()
    files_to_process = []
    if ignore_folders:
        for file in os.listdir(folder_location):
            if file.lower().endswith(('.xml', '.tmx')):
                file_path = os.path.join(folder_location, file)
                files_to_process.append(file_path)
    else:
        for root, dirs, files in os.walk(folder_location):
            for file in files:
                if file.lower().endswith(('.xml', '.tmx')):
                    file_path = os.path.join(root, file)
                    files_to_process.append(file_path)
    return files_to_process

    
def GetOutputFolder():
    root_dirs = toml.load("input/root_dir.toml")
    output_dir = None
    for key, path in root_dirs.items():
        if key.endswith("_OUTPUT"):
            input_key = key.replace("_OUTPUT", "_INPUT")
            if input_key in root_dirs and os.path.exists(root_dirs[input_key]):
                os.makedirs(path, exist_ok=True)
                return path
    raise Exception("Could not find output directory. Please update input/root_dir.toml")
    
    
    
def GetPatternRoot():
    '''Retrieve the Pattern folder'''
    root_dirs = toml.load("input/root_dir.toml")
    for key, path in root_dirs.items():
        if key.endswith("_ROOT") and os.path.exists(path):
            return os.path.join(path, "star_tools/patterns/")
    raise Exception("Could not find the Root Level directory. Please update input/root_dir.toml. " + "Level directory needs to have a '/star_tools/patterns' folder")
    


def GetTemplateRoot():
    '''Retrieve the Templates folder. Templates are similar to patterns, but are missing values'''
    root_dirs = toml.load("input/root_dir.toml")
    for key, path in root_dirs.items():
        if key.endswith("_ROOT") and os.path.exists(path):
            return os.path.join(path, "star_tools/templates/")
    raise Exception("Could not find the Root Level directory. Please update input/root_dir.toml. " +
            "Level directory needs to have a '/star_tools/templates' folder")

    
def GetRemapRoot():
    root_dirs = toml.load("input/root_dir.toml")
    for key, path in root_dirs.items():
        if key.endswith("_ROOT") and os.path.exists(path):
            return os.path.join(path, "star_tools/remaps/")
    raise Exception("Could not find the Root Level directory. Please update input/root_dir.toml. " +
        "Level directory needs to have a '/star_tools/remaps' folder")
            
def GetGfxRoot():
    root_dirs = toml.load("input/root_dir.toml")
    for key, path in root_dirs.items():
        if key.endswith("_ROOT") and os.path.exists(path):
            return os.path.join(path, "gfx/")
    raise Exception("Could not find the gfx directory. Please update input/root_dir.toml. " +
        "input directory needs to have a 'gfx' folder")

def GetFullLevelPath(filename):
    '''Given a name like x01, will construct the full path to the "level" & add ".xml" extension to the end'''
    if not filename.endswith(".xml"):
        return GetLevelRoot() + filename + ".xml"
    return GetLevelRoot() + filename

def GetFullPatternPath(filename):
    '''Given a name like breakables, will construct the full path to the "pattern" & add ".xml" extension to the end'''
    if not filename.endswith(".xml"):
        return GetPatternRoot() + filename + ".xml"
    return GetPatternRoot() + filename

def GetFullTemplatePath(filename):
    '''Given a name like breakables, will construct the full path to the "pattern" & add ".xml" extension to the end'''
    if not filename.endswith(".xml"):
        return GetTemplateRoot() + filename + ".xml"
    return GetTemplateRoot() + filename

def GetFullRemapPath(filename):
    '''Given a name like breakables, will construct the full path to the "pattern" & add ".xml" extension to the end'''
    if not filename.endswith(".xml"):
        return GetRemapRoot() + filename + ".xml"
    return GetRemapRoot() + filename

def GetFullGfxPath(filename):
    '''Given a name like tiles, will construct the full path to the image & add ".png" extension to the end'''
    if not filename.endswith(".png"):
        return GetGfxRoot() + filename + ".png"
    return GetGfxRoot() + filename

def StripFilename(file_path):
    '''Gets the Filename without the path leading to nor the ending extension'''
    # Extract the filename with extension
    filename_with_extension = os.path.basename(file_path)
    
    # Split the filename and the extension
    filename_without_extension, _ = os.path.splitext(filename_with_extension)

    return filename_without_extension





def CreateFolderAt(folder_path):
    '''Basically just creates a folder at the designated directory'''
    if not os.path.exists(folder_path):
        os.makedirs(folder_path)
        print(f'Created new directory: {folder_path}')

def EnsureFolderExists(filename):
    '''
     Create new folders if provided one does not exist
     Also accepts full filename, e.g. if provided "Desktop/Folder/image.png", check if "Desktop/Folder" exists
    '''

    # If provided string is not a folder's path, remove characters past the last /
    folder_path = filename
    if not filename.endswith("/"):
        folder_path = "/".join( filename.split("/")[0:-1] )

    # Create new folder if not already exist
    CreateFolderAt(folder_path)

def FixFolderPath(folder_path):
    '''
     Creates a new folder if one doesn't exist yet
     Return a fixed string of the folder path to ensure it ends with '\' or '/'
    '''

    # TODO Check if it's a folder path, and not like a PNG file
    
    # Create new folder if not already exist
    CreateFolderAt(folder_path)

    # Add the slash character at the end. This allows the path to directly append filename as string
    #  e.g. full_path = "Desktop/Folder/" + filename
    if '/' in folder_path:
        if not folder_path.endswith('/'): folder_path += '/'
    elif '\\' in folder_path:
        if not folder_path.endswith('\\'): folder_path += '\\'
    return folder_path

def IsOnTyComputer():
    '''
     Returns True if on TY's computer, False if on Q's computer
    '''
    return not 'qtran' in GetGfxRoot()



