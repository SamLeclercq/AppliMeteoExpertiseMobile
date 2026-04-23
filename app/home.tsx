import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function HomeScreen() {
  const router = useRouter();
  const [favoris, setFavoris] = useState([]);

  useFocusEffect(
    useCallback(() => {
      const chargerFavoris = async () => {
        try {
          const saved = await AsyncStorage.getItem("favorisCache");
          if (saved) setFavoris(JSON.parse(saved));
        } catch (e) {
          console.error("Erreur de chargement", e);
        }
      };
      chargerFavoris();
    }, [])
  );

  const obtenirHeureFavori = (timezone) => {
    return new Date().toLocaleTimeString("fr-FR", {
      timeZone: timezone, hour: "2-digit", minute: "2-digit"
    });
  };

  const retirerFavori = async (villeId) => {
    const nouvelleListe = favoris.filter(v => v.id !== villeId);
    setFavoris(nouvelleListe);
    await AsyncStorage.setItem("favorisCache", JSON.stringify(nouvelleListe));
  };
  return (
    
    <View style={styles.containerFavoris}>
      <TouchableOpacity 
        style={styles.boutonVersRecherche} 
        onPress={() => router.push("/meteo")}
      >
        <Text style={styles.texteBoutonRecherche}>Chercher une ville</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Mes Favoris</Text>    
      {favoris.length === 0 ? (
        <Text style={styles.vide}>Clique sur l'étoile pour ajouter la ville recherchée aux favoris</Text>
      ) : (
        <ScrollView style={styles.liste}>
          {favoris.map((ville) => (
            <View key={ville.id} style={styles.cardFavori}>
              <View style={styles.infoVille}>
                <Text style={styles.nomVille}>{ville.name}</Text>
                <Text style={styles.pays}>{ville.country}</Text>
                <View style={styles.heureTempFavori}>
                  <Text style={styles.detailFavori}>{obtenirHeureFavori(ville.timezone)}</Text>
                  {ville.temperature !== null && <Text style={styles.detailFavori}>{ville.temperature}°C</Text>}
                </View>
              </View>
              <TouchableOpacity onPress={() => retirerFavori(ville.id)}>
                <Text style={styles.etoile}>⭐</Text>
              </TouchableOpacity>             
            </View>
            
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  containerFavoris: { flex: 1, padding: 24, paddingTop: 80, backgroundColor: "#393D3F" },
  boutonVersRecherche: { backgroundColor: "#4A4D4F", padding: 15, borderRadius: 25, marginBottom: 30, alignItems: "center" },
  texteBoutonRecherche: { color: "white", fontWeight: "bold", fontSize: 16 },
  title: { fontSize: 32, fontWeight: "bold", color: "white", textAlign: "center", marginBottom: 20 },
  cardFavori: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "#4A4D4F", borderRadius: 12, padding: 16, marginBottom: 12 },
  infoVille: { flex: 1 },
  nomVille: { fontSize: 20, fontWeight: "bold", color: "white" },
  pays: { color: "#ccc" },
  heureTempFavori: { flexDirection: "row", gap: 10, marginTop: 5 },
  detailFavori: { color: "white" },
  etoile: { fontSize: 24 },
  vide: { color: "white", textAlign: "center", marginTop: 50, opacity: 0.6 }
});