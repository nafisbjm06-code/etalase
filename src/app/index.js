import { useEffect, useState } from 'react';
import {
    FlatList,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BannerPromo from '@/components/BannerPromo';
import KartuProduk from '@/components/KartuProduk';
import { LayarError, LayarMemuat } from '@/components/LayarStatus';
import { WARNA } from '@/constants/warna';
import { ambilDaftarProduk } from '@/lib/api';

export default function Beranda() {
    const router = useRouter();
    const [daftarProduk, setDaftarProduk] = useState([]);
    const [memuat, setMemuat] = useState(true);
    const [pesanError, setPesanError] = useState('');
    const [favorit, setFavorit] = useState([]);
    const [kataKunci, setKataKunci] = useState('');
    const [kategoriAktif, setKategoriAktif] = useState('semua');
    const [urutTermurah, setUrutTermurah] = useState(false);
    const [menyegarkan, setMenyegarkan] = useState(false);

    async function muatProduk() {
        setMemuat(true);
        setPesanError('');
        try {
            const data = await ambilDaftarProduk();
            setDaftarProduk(data);
        } catch (error) {
            setPesanError(error.message);
        } finally {
            setMemuat(false);
        }
    }

    useEffect(() => {
        muatProduk();
    }, []);

    async function segarkan() {
        setMenyegarkan(true);
        try {
            const data = await ambilDaftarProduk();
            setDaftarProduk(data);
        } catch (error) {
            setPesanError(error.message);
        } finally {
            setMenyegarkan(false);
        }
    }

    function ubahFavorit(id) {
        if (favorit.includes(id)) {
            setFavorit(favorit.filter((idFavorit) => idFavorit !== id));
        } else {
            setFavorit([...favorit, id]);
        }
    }

    if (memuat) {
        return <LayarMemuat />;
    }

    if (pesanError) {
        return <LayarError pesan={pesanError} onCobaLagi={muatProduk} />;
    }

    const daftarKategori = [
        'semua',
        ...new Set(daftarProduk.map((produk) => produk.category)),
    ];

    const produkTersaring = daftarProduk.filter(
        (produk) =>
            (kategoriAktif === 'semua' || produk.category === kategoriAktif) &&
            produk.title.toLowerCase().includes(kataKunci.toLowerCase()),
    );

    const produkTampil = urutTermurah
        ? [...produkTersaring].sort((a, b) => a.price - b.price)
        : produkTersaring;

    return (
        <View style={styles.layar}>
            <View style={styles.kepala}>
                <Text style={styles.sapaan}>Halo, selamat datang 👋</Text>
                <Text style={styles.judul}>Temukan produk favoritmu</Text>
                <View style={styles.kotakCari}>
                    <Ionicons name="search" size={20} color={WARNA.teksRedup} />
                    <TextInput
                        style={styles.inputCari}
                        placeholder="Cari produk..."
                        placeholderTextColor={WARNA.teksRedup}
                        value={kataKunci}
                        onChangeText={setKataKunci}
                    />
                    {kataKunci !== '' && (
                        <Pressable onPress={() => setKataKunci('')} hitSlop={8}>
                            <Ionicons
                                name="close-circle"
                                size={20}
                                color={WARNA.teksRedup}
                            />
                        </Pressable>
                    )}
                </View>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.daftarKategori}
                    contentContainerStyle={styles.isiKategori}
                >
                    {daftarKategori.map((kategori) => {
                        const aktif = kategori === kategoriAktif;
                        return (
                            <Pressable
                                key={kategori}
                                onPress={() => setKategoriAktif(kategori)}
                                style={[
                                    styles.tombolKategori,
                                    aktif && styles.tombolKategoriAktif,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.teksKategori,
                                        aktif && styles.teksKategoriAktif,
                                    ]}
                                >
                                    {kategori.split('-').join(' ')}
                                </Text>
                            </Pressable>
                        );
                    })}
                </ScrollView>
                <View style={styles.barisJumlah}>
                    <Text style={styles.jumlah}>
                        {produkTampil.length} produk ditemukan
                    </Text>
                    <Pressable
                        onPress={() => setUrutTermurah(!urutTermurah)}
                        style={[
                            styles.tombolTermurah,
                            urutTermurah && styles.tombolTermurahAktif,
                        ]}
                    >
                        <Ionicons
                            name="swap-vertical"
                            size={14}
                            color={urutTermurah ? '#FFFFFF' : WARNA.utama}
                        />
                        <Text
                            style={[
                                styles.teksTermurah,
                                urutTermurah && styles.teksTermurahAktif,
                            ]}
                        >
                            Termurah
                        </Text>
                    </Pressable>
                </View>
            </View>
            <BannerPromo
                judul="Diskon Akhir Pekan"
                keterangan="Hemat hingga 30% untuk produk pilihan"
            />
            <FlatList
                data={produkTampil}
                keyExtractor={(produk) => produk.id.toString()}
                numColumns={2}
                columnWrapperStyle={styles.barisKolom}
                contentContainerStyle={styles.isiDaftar}
                refreshing={menyegarkan}
                onRefresh={segarkan}
                renderItem={({ item }) => (
                    <KartuProduk
                        produk={item}
                        favorit={favorit.includes(item.id)}
                        onTekan={() => router.push(`/produk/${item.id}`)}
                        onTekanFavorit={() => ubahFavorit(item.id)}
                    />
                )}
                ListEmptyComponent={
                    <View style={styles.kosong}>
                        <Ionicons
                            name="search-outline"
                            size={56}
                            color={WARNA.garis}
                        />
                        <Text style={styles.judulKosong}>
                            Produk tidak ditemukan
                        </Text>
                        <Text style={styles.teksKosong}>
                            Coba kata kunci lain, misalnya "watch" atau "apple".
                        </Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    layar: {
        flex: 1,
    },
    kepala: {
        paddingHorizontal: 16,
        paddingTop: 16,
    },

    sapaan: {
        fontSize: 14,
        color: WARNA.teksRedup,
    },
    judul: {
        fontSize: 22,
        fontWeight: 'bold',
        color: WARNA.teks,
        marginTop: 4,
        marginBottom: 16,
    },
    kotakCari: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: WARNA.kartu,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: WARNA.garis,
        paddingHorizontal: 12,
    },
    inputCari: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 15,
        color: WARNA.teks,
    },
    daftarKategori: {
        marginTop: 12,
    },
    isiKategori: {
        gap: 8,
    },
    tombolKategori: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: WARNA.kartu,
        borderWidth: 1,
        borderColor: WARNA.garis,
    },
    tombolKategoriAktif: {
        backgroundColor: WARNA.utama,
        borderColor: WARNA.utama,
    },
    teksKategori: {
        fontSize: 13,
        fontWeight: '600',
        color: WARNA.teks,
        textTransform: 'capitalize',
    },
    teksKategoriAktif: {
        color: '#FFFFFF',
    },
    barisJumlah: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
        marginBottom: 12,
    },
    jumlah: {
        fontSize: 13,
        color: WARNA.teksRedup,
    },
    tombolTermurah: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 16,
        backgroundColor: WARNA.utamaMuda,
    },
    tombolTermurahAktif: {
        backgroundColor: WARNA.utama,
    },
    teksTermurah: {
        fontSize: 12,
        fontWeight: 'bold',
        color: WARNA.utama,
    },
    teksTermurahAktif: {
        color: '#FFFFFF',
    },

    isiDaftar: {
        paddingHorizontal: 16,
    },
    barisKolom: {
        justifyContent: 'space-between',
    },
    kosong: {
        alignItems: 'center',
        paddingTop: 48,
        paddingHorizontal: 32,
    },
    judulKosong: {
        fontSize: 16,
        fontWeight: 'bold',
        color: WARNA.teks,
        marginTop: 12,
    },
    teksKosong: {
        fontSize: 14,
        color: WARNA.teksRedup,
        textAlign: 'center',
        marginTop: 4,
    },
});
