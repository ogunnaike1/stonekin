"""The five product forms and their web materials. A proposal: change the numbers when the real packaging is chosen."""

from stonelab_kit import *


def kit():
    k = dict(
        glass=mat_glass(),
        liquid=mat_liquid(),
        brass=mat_brass(),
        cream=mat_cream(),
        porcelain=mat_porcelain(),
        frost=mat_glass("Frosted", rough=0.30, tint="E9EFE9", density=0.8),
    )
    for n in range(1, 6):
        k[n] = mat_strata(f"Cap {n}", 0, 0.36, wobble=0.016, polish=0.5, grain=0.6, stops=zone(n))
    k["j4"] = mat_strata("Lid 4", 0, 0.19, wobble=0.012, polish=0.5, grain=0.6, stops=zone(4))
    return k


def bottle(k, n, loc=(0, 0, 0), rot=(0, 0, 0), lift=0.0, label=True):
    """The five product forms, one per layer."""
    lab = (lambda t: mat_label("Label " + t, t + ".png")) if label else (lambda t: None)
    if n == 1:
        return vessel(
            "Cleanser",
            R=0.25,
            body=1.08,
            cap=0.36,
            fill=0.92,
            glass=k["frost"],
            liquid=mat_principled("Gel", "E3E8DC", rough=0.45, sss=0.5, sss_scale=0.1),
            stone=k[1],
            brass=k["brass"],
            label=lab("label_cleanser"),
            label_w=0.42,
            label_h=0.48,
            label_z=0.29,
            pipette=False,
            loc=loc,
            rot=rot,
        )
    if n == 2:
        return vessel(
            "Essence",
            R=0.215,
            body=1.16,
            cap=0.36,
            fill=0.84,
            glass=k["glass"],
            liquid=mat_liquid("Essence liquid", "DDE9DC", 1.6, 1.34),
            stone=k[2],
            brass=k["brass"],
            label=lab("label_essence"),
            label_w=0.38,
            label_h=0.46,
            label_z=0.33,
            pipette=False,
            loc=loc,
            rot=rot,
        )
    if n == 3:
        return vessel(
            "Serum",
            glass=k["glass"],
            liquid=k["liquid"],
            stone=k[3],
            brass=k["brass"],
            cap=0.36,
            label=lab("label_serum"),
            label_w=0.35,
            label_h=0.42,
            label_z=0.26,
            loc=loc,
            rot=rot,
            cap_lift=lift,
        )
    if n == 4:
        return jar(
            "Cream",
            glass=k["glass"],
            cream=k["cream"],
            stone=k["j4"],
            brass=k["brass"],
            cap=0.19,
            label=lab("label_cream"),
            label_w=0.46,
            label_h=0.19,
            label_z=0.07,
            loc=loc,
            rot=rot,
        )
    return solid_vessel(
        "Day cream",
        0.20,
        0.94,
        0.36,
        k["porcelain"],
        k[5],
        k["brass"],
        lab("label_protect"),
        label_w=0.36,
        label_h=0.42,
        label_z=0.27,
        loc=loc,
        rot=rot,
    )
