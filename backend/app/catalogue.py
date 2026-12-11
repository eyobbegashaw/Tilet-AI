"""Reference catalogue built from master.csv (written by the preprocessing notebook) and the 224-px images."""
from pathlib import Path
from typing import Optional

import pandas as pd


class Catalogue:
    def __init__(self, df: pd.DataFrame):
        self.df = df

    @classmethod
    def load(cls, directory):
        directory = Path(directory)
        csv = directory / "master.csv"
        if not csv.exists():
            return None
        df = pd.read_csv(csv)
        need = {"uid", "cls"}
        if not need <= set(df.columns):
            raise RuntimeError(f"master.csv must contain {need}")
        for col in ["color_folder", "color_est", "occasion_folder"]:
            if col not in df.columns:
                df[col] = "unspecified"
        df = df[[(directory / "images" / f"{int(u)}.jpg").exists() for u in df["uid"]]].reset_index(drop=True)
        return cls(df)

    def options(self) -> dict:
        colors = sorted((set(self.df["color_folder"]) | set(self.df["color_est"])) - {"unspecified", "none"})
        occ = [o for o in sorted(set(self.df["occasion_folder"])) if o != "unspecified"]
        return {"classes": sorted(set(self.df["cls"])), "colors": colors, "occasions": occ}

    def _filter(self, cls_: Optional[str], color: Optional[str], occasion: Optional[str]):
        d = self.df
        if cls_:
            d = d[d["cls"] == cls_]
        if color:
            d = d[(d["color_folder"] == color) | (d["color_est"] == color)]
        if occasion:
            d = d[d["occasion_folder"] == occasion]
        return d

    @staticmethod
    def _items(d: pd.DataFrame):
        return [{"uid": int(r.uid), "cls": r.cls, "image_url": f"/catalogue-images/{int(r.uid)}.jpg",
                 "color": r.color_est, "occasion": r.occasion_folder} for r in d.itertuples()]

    def search(self, cls_=None, color=None, occasion=None, limit=24):
        d = self._filter(cls_, color, occasion)
        return self._items(d.sample(min(limit, len(d))) if len(d) else d)

    def family(self, color=None, occasion=None, per_member=6):
        """Mother -> kemis, father -> men. Filters are relaxed step by step so a member is never left empty by accident."""
        out, relaxed = {}, []
        for member, cls_ in [("mother", "kemis"), ("father", "men")]:
            for use_color, use_occ in [(True, True), (True, False), (False, True), (False, False)]:
                d = self._filter(cls_, color if use_color else None, occasion if use_occ else None)
                if len(d):
                    if (color and not use_color) or (occasion and not use_occ):
                        relaxed.append(member)
                    out[member] = self._items(d.sample(min(per_member, len(d))))
                    break
            else:
                out[member] = []
        out["children"] = []
        out["notes"] = ["The dataset has no child-garment class yet, so no child designs are shown. "
                        "Use the adult references with a tailor, or collect kids images."]
        if relaxed:
            out["notes"].append(f"No exact match for {', '.join(relaxed)}: some filters were relaxed.")
        return out
