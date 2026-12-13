# Each pose: bone -> (world direction the bone should point, twist degrees about its own axis)
# The character faces -Y; its right arm is on -X.
POSES = {
    "base": {
        "upperarm01.R": ((-0.16, 0.03, -1.0), 0), "lowerarm01.R": ((-0.06, -0.22, -1.0), 0),
        "upperarm01.L": ((0.16, 0.03, -1.0), 0), "lowerarm01.L": ((0.06, -0.22, -1.0), 0),
    },
}
POSES["idle"] = POSES["base"]
POSES["listening"] = dict(POSES["base"], **{"head": ((-0.07, -0.16, 1.0), 0), "eye.L": ((0.0, -1.0, -0.42), 0), "eye.R": ((0.0, -1.0, -0.42), 0)})
POSES["thinking"] = dict(POSES["base"], **{"head": ((0.09, -0.02, 1.0), 0), "eye.L": ((-0.42, -1.0, 0.02), 0), "eye.R": ((-0.42, -1.0, 0.02), 0)})
POSES["wave"] = dict(POSES["base"], **{
    "upperarm01.R": ((-0.5, -0.42, -0.75), 0),
    "lowerarm01.R": ((0.3, -0.3, 1.0), 0),
    "wrist.R": ((0.1, -0.15, 1.0), 0),
})

POSES["wave1"] = dict(POSES["wave"], **{"wrist.R": ((-0.28, -0.15, 1.0), 0), "lowerarm01.R": ((0.22, -0.3, 1.0), 0)})
POSES["wave2"] = dict(POSES["wave"], **{"wrist.R": ((0.42, -0.15, 1.0), 0), "lowerarm01.R": ((0.36, -0.3, 1.0), 0)})
POSES["blink"] = POSES["base"]
POSES["thinkface"] = POSES["thinking"]
