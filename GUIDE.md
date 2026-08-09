# AirQR Operational & Transfer Guide

This guide provides practical instructions for conducting optimal optical transfers using AirQR.

---

## 1. Operating Requirements

- **Transmitting Device**: Any modern browser (Chrome, Safari, Firefox, Edge) on Desktop, Tablet, or Mobile.
- **Receiving Device**: Device with an operational camera and camera permission granted.
- **Recommended File Size**: Under **50 KB** (documents, keys, small images, configs, text files). Larger files can be transferred by adjusting framerate and distance.

---

## 2. Step-by-Step Transfer Walkthrough

### Sender
1. Navigate to `/send`.
2. Drag and drop or browse to select your file payload.
3. Click **Start Transmitting**.
4. Adjust the **FPS Slider** (default 12 FPS) depending on the receiving camera capability.

### Receiver
1. Navigate to `/receive`.
2. Grant camera access when prompted.
3. Align the transmitting device screen within the green scanning viewfinder corners.
4. Watch the progress bar fill as fountain fragments are collected.
5. Upon completion, verify the SHA-256 checksum status and click **Download File**.

---

## 3. Optical Transfer Optimization Tips

| Challenge | Cause | Resolution |
| --- | --- | --- |
| **Stalled Progress** | Low screen contrast or glare | Increase transmitter screen brightness to 100% and tilt screen away from overhead lighting. |
| **Missed Frames** | Motion blur or camera instability | Hold both devices steady or rest them on a stable surface. Reduce FPS to 8–10. |
| **Camera Access Denied** | Insecure context or missing permission | Ensure URL uses `https://` or `localhost`. Check browser site settings for camera permissions. |
