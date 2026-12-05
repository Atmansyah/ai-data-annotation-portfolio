# LiDAR Point Cloud – Parking Lot Annotation

![LiDAR parking slot annotation example](parking_lot_annotation_anonymized.png)

> English · [Bahasa Indonesia](#anotasi-lidar-point-cloud--area-parkir)

## Overview

This project describes my work on **LiDAR point cloud annotation for parking lots**: marking parking slots in a bird's-eye view (BEV) of the point cloud and classifying each slot by its layout. This kind of data is used to train AI models for parking-related perception, such as automated parking systems.

## My Role

- Mark each parking slot as a polygon in the bird's-eye view
- Classify every slot by its layout type: **Perpendicular, Parallel, Diagonal, Step**
- Cross-check my annotations against the multi-camera images of the same scene
- Review my own work for accuracy and consistency before submitting

## Workflow

1. **View the scene**: open the point cloud in bird's-eye view
2. **Find the slots**: identify every parking slot in the scene
3. **Draw polygons**: outline each slot so that its corners and edges are accurate
4. **Classify**: assign the correct layout class to each slot
5. **Cross-check**: compare with the camera images to confirm slot boundaries and types
6. **Submit**: send the annotation after a final review

## What I Pay Attention To

| Area | What it means |
|---|---|
| Polygon accuracy | Corners and edges follow the real slot boundaries |
| Correct class | Each slot gets the right layout type |
| Completeness | No slot is skipped, including partly visible ones |
| Camera cross-check | Point cloud and camera views agree with each other |
| Consistency | Similar slots are annotated in the same way across scenes |

*These are my own general summaries of good annotation practice.*

## Skills Demonstrated

- Reading LiDAR point clouds and bird's-eye views
- Precision in polygon annotation
- Combining multiple data sources (point cloud and cameras) for verification
- Following annotation guidelines accurately and labeling consistently

## Confidentiality

No client or platform name, internal guideline, or real data is included in this repository. The image shown is an example created for this portfolio. This page only describes the type of work and the process in general terms.

---

# Anotasi LiDAR Point Cloud – Area Parkir

## Ringkasan

Proyek ini menjelaskan pekerjaan saya pada **anotasi LiDAR point cloud untuk area parkir**: menandai slot parkir pada tampilan bird's-eye view (BEV) dari point cloud dan mengklasifikasikan setiap slot berdasarkan tata letaknya. Data seperti ini dipakai untuk melatih model AI untuk persepsi terkait parkir, misalnya sistem parkir otomatis.

## Peran Saya

- Menandai setiap slot parkir sebagai polygon pada bird's-eye view
- Mengklasifikasikan tiap slot berdasarkan jenis tata letak: **Perpendicular, Parallel, Diagonal, Step**
- Membandingkan hasil anotasi dengan gambar multi-kamera dari adegan yang sama
- Memeriksa pekerjaan sendiri agar akurat dan konsisten sebelum dikirim

## Alur Kerja

1. **Lihat adegan**: membuka point cloud dalam bird's-eye view
2. **Temukan slot**: mengidentifikasi semua slot parkir dalam adegan
3. **Gambar polygon**: menggambar batas tiap slot dengan sudut dan sisi yang akurat
4. **Klasifikasi**: memberi kelas tata letak yang tepat pada setiap slot
5. **Cek silang**: membandingkan dengan gambar kamera untuk memastikan batas dan jenis slot
6. **Kirim**: mengirim anotasi setelah pemeriksaan akhir

## Hal yang Saya Perhatikan

| Aspek | Artinya |
|---|---|
| Akurasi polygon | Sudut dan sisi mengikuti batas slot yang sebenarnya |
| Kelas yang benar | Setiap slot mendapat jenis tata letak yang tepat |
| Kelengkapan | Tidak ada slot yang terlewat, termasuk yang terlihat sebagian |
| Cek silang kamera | Point cloud dan tampilan kamera saling sesuai |
| Konsistensi | Slot serupa dianotasi dengan cara yang sama di semua adegan |

*Ini adalah ringkasan umum dengan kata-kata saya sendiri tentang praktik anotasi yang baik.*

## Keterampilan yang Ditunjukkan

- Membaca LiDAR point cloud dan bird's-eye view
- Ketelitian dalam anotasi polygon
- Menggabungkan beberapa sumber data (point cloud dan kamera) untuk verifikasi
- Mengikuti guideline anotasi dengan akurat dan melabeli secara konsisten

## Kerahasiaan

Repositori ini tidak memuat nama klien atau platform, guideline internal, maupun data asli. Gambar yang ditampilkan adalah contoh yang dibuat untuk portfolio ini. Halaman ini hanya menjelaskan jenis pekerjaan dan prosesnya secara umum.
