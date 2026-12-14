import { StyleSheet, Text, View } from "react-native";
import { WARNA } from "@/constants/warna";

export default function BannerPromo({ judul, keterangan }) {
    return (
        <View style={styles.banner}>
            <Text style={styles.judul}>{judul}</Text>
            <Text style={styles.keterangan}>{keterangan}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    banner: {
        backgroundColor: WARNA.utama,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        gap: 4,
    },
    judul: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#FFFFFF",
    },
    keterangan: {
        fontSize: 14,
        color: "#FFFFFF",
        opacity: 0.9,
    },
});
