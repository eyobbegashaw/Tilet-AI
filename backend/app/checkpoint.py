import torch


def load_checkpoint(path):
    """Load one of OUR OWN checkpoint files on the CPU (they were trained on a GPU in Colab)."""
    try:
        return torch.load(path, map_location="cpu", weights_only=True)
    except TypeError:                      # very old torch without the weights_only argument
        return torch.load(path, map_location="cpu")
