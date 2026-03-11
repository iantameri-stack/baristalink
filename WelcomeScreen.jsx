import { View, Text, StyleSheet, TouchableOpacity, StatusBar, ImageBackground, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

const logo = require('./assets/logo.png');

const COLORS = {
  woodDark:      '#3B1F0A',
  honeyGold:     '#C8860A',
  oatMilk:       '#F5EDD6',
  textSecondary: 'rgba(59, 31, 10, 0.6)',
};

const woodBg = require('./assets/wood-bg.jpg');

export default function WelcomeScreen({ navigation }) {
  return (
    <ImageBackground source={woodBg} style={styles.bg} resizeMode="cover">
      <StatusBar barStyle="dark-content" />
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.content}>

            {/* Header */}
            <View style={styles.header}>
              <Image source={logo} style={styles.logoImage} />
              <Text style={styles.brandTitle}>Baristas</Text>
              <Text style={styles.brandSubtitle}>Your coffee skills,{'\n'}on your schedule.</Text>
            </View>

            {/* Features */}
            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <View style={styles.iconBadge}>
                  <Feather name="map-pin" size={20} color="#fff" />
                </View>
                <Text style={styles.featureText}>Find shifts near you</Text>
              </View>
              <View style={styles.featureItem}>
                <View style={styles.iconBadge}>
                  <Feather name="shield" size={20} color="#fff" />
                </View>
                <Text style={styles.featureText}>Build your reputation</Text>
              </View>
              <View style={styles.featureItem}>
                <View style={styles.iconBadge}>
                  <MaterialCommunityIcons name="hand-coin-outline" size={20} color="#fff" />
                </View>
                <Text style={styles.featureText}>Get paid fairly</Text>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={() => navigation.navigate('Register')}
                activeOpacity={0.8}
              >
                <Text style={styles.btnPrimaryText}>Get Started as Barista</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnSecondary}
                onPress={() => navigation.navigate('Login')}
                activeOpacity={0.7}
              >
                <Text style={styles.btnSecondaryText}>I already have an account</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.managerLink}
                onPress={() => navigation.navigate('ManagerWelcome')}
              >
                <Text style={styles.managerLinkText}>I manage a coffee shop →</Text>
              </TouchableOpacity>
            </View>

          </View>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 245, 220, 0.15)',
  },
  safeArea: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 16,
    paddingBottom: 28,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
  },
  logoImage: {
    width: 210,
    height: 210,
    resizeMode: 'contain',
    marginBottom: -12,
  },
  brandTitle: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.woodDark,
    letterSpacing: 0.5,
    marginTop: 0,
  },
  brandSubtitle: {
    fontSize: 16,
    color: COLORS.woodDark,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 22,
    opacity: 0.85,
  },
  featuresList: {
    width: '100%',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: 'rgba(255, 245, 220, 0.55)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.honeyGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: 17,
    color: COLORS.woodDark,
    marginLeft: 14,
    fontWeight: '600',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
  },
  btnPrimary: {
    backgroundColor: COLORS.honeyGold,
    width: '100%',
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 6,
  },
  btnPrimaryText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  btnSecondary: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.honeyGold,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  btnSecondaryText: {
    color: COLORS.woodDark,
    fontSize: 16,
    fontWeight: '600',
  },
  managerLink: {
    marginTop: 14,
  },
  managerLinkText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
});
