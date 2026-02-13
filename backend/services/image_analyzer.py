# backend/services/image_analyzer.py
import cv2
import numpy as np
from PIL import Image
import requests
from io import BytesIO
import logging
import os

logger = logging.getLogger(__name__)

class CropImageAnalyzer:
    """
    Rule-based crop damage assessment system
    
    This analyzer uses image color analysis (HSV color space) to estimate
    crop health and damage percentage. It analyzes:
    - Green pixel ratio (healthy crops have higher green)
    - Brown/yellow pixels (indicates stress/disease)
    - Texture and color variance
    
    Academic Justification:
    - Green color is a proxy for chlorophyll presence (plant health)
    - Brown/yellow indicates senescence or stress
    - This approach is transparent, explainable, and suitable for
      demonstrating AI concepts in agricultural tech
    """
    
    def __init__(self):
        self.damage_classes = {
            "Healthy": {"min_green": 70, "max_green": 100, "damage": 5},
            "Mild": {"min_green": 50, "max_green": 70, "damage": 20},
            "Moderate": {"min_green": 30, "max_green": 50, "damage": 40},
            "Severe": {"min_green": 0, "max_green": 30, "damage": 65}
        }
    
    def download_image(self, image_url: str) -> np.ndarray:
        """Download image from URL or read from local filesystem"""
        try:
            # Check if it's a local file path
            if "localhost" in image_url and "/static/" in image_url:
                # Extract path after /static/
                file_path = image_url.split("/static/")[-1]
                local_path = os.path.join("static", file_path)
                
                if os.path.exists(local_path):
                    img = Image.open(local_path)
                    return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
                else:
                    raise ValueError(f"Local file not found: {local_path}")
            
            elif image_url.startswith("/static/"):
                # Relative path starting with /static/
                local_path = image_url.lstrip("/")
                if os.path.exists(local_path):
                    img = Image.open(local_path)
                    return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
                else:
                    raise ValueError(f"Local file not found: {local_path}")
            
            elif image_url.startswith("file://"):
                local_path = image_url.replace("file://", "")
                if os.path.exists(local_path):
                    img = Image.open(local_path)
                    return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
                else:
                    raise ValueError(f"Local file not found: {local_path}")
            
            # Otherwise, download from external URL
            response = requests.get(image_url, timeout=15)
            response.raise_for_status()
            img = Image.open(BytesIO(response.content))
            return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
        except requests.exceptions.RequestException as e:
            logger.error(f"Error downloading image: {e}")
            raise ValueError(f"Could not download image from: {image_url}. Error: {str(e)}")
        except Exception as e:
            logger.error(f"Error loading image: {e}")
            raise ValueError(f"Could not load image from: {image_url}. Error: {str(e)}")
    
    def calculate_green_ratio(self, image: np.ndarray) -> float:
        """
        Calculate the percentage of green pixels in the image
        
        Green detection in HSV:
        - H (Hue): 35-85 degrees (green range in HSV)
        - S (Saturation): > 40 (vibrant colors)
        - V (Value): > 40 (sufficient brightness)
        """
        # Convert BGR to HSV
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        
        # Define green color range in HSV
        lower_green = np.array([35, 40, 40])
        upper_green = np.array([85, 255, 255])
        
        # Create mask for green pixels
        green_mask = cv2.inRange(hsv, lower_green, upper_green)
        
        # Calculate green ratio
        green_pixels = cv2.countNonZero(green_mask)
        total_pixels = image.shape[0] * image.shape[1]
        green_ratio = (green_pixels / total_pixels) * 100
        
        return green_ratio
    
    def calculate_brown_ratio(self, image: np.ndarray) -> float:
        """
        Calculate percentage of brown/yellow pixels (damage indicators)
        
        Brown/Yellow detection in HSV:
        - H (Hue): 10-25 degrees (yellow-brown range)
        - S (Saturation): > 30 (visible color)
        - V (Value): > 40 (brightness)
        """
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        
        # Define brown/yellow range
        lower_brown = np.array([10, 30, 40])
        upper_brown = np.array([25, 255, 255])
        
        brown_mask = cv2.inRange(hsv, lower_brown, upper_brown)
        brown_pixels = cv2.countNonZero(brown_mask)
        total_pixels = image.shape[0] * image.shape[1]
        brown_ratio = (brown_pixels / total_pixels) * 100
        
        return brown_ratio
    
    def calculate_color_variance(self, image: np.ndarray) -> float:
        """
        Calculate color variance (texture roughness indicator)
        Higher variance suggests disease/damage patterns
        """
        # Convert to grayscale and calculate Laplacian variance
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        laplacian_variance = cv2.Laplacian(gray, cv2.CV_64F).var()
        return laplacian_variance
    
    def classify_health_status(self, green_ratio: float, brown_ratio: float) -> tuple:
        """
        Classify crop health based on color analysis
        
        Returns: (health_status, damage_percentage, damage_type)
        """
        # Normalize green ratio (cap at 100)
        green_ratio = min(green_ratio, 100)
        
        # Determine health status
        if green_ratio >= 70:
            health_status = "Healthy"
            damage_percentage = 5
            damage_type = "None"
        elif green_ratio >= 50:
            health_status = "Mild"
            damage_percentage = 20
            damage_type = "Water Stress / Nutrient Deficiency"
        elif green_ratio >= 30:
            health_status = "Moderate"
            damage_percentage = 40
            # Determine damage type based on brown ratio
            if brown_ratio > 15:
                damage_type = "Pest / Disease"
            else:
                damage_type = "Water Stress / Drought"
        else:
            health_status = "Severe"
            damage_percentage = 65
            if brown_ratio > 20:
                damage_type = "Severe Pest / Disease"
            else:
                damage_type = "Severe Drought / Flood Damage"
        
        return health_status, damage_percentage, damage_type
    
    def analyze_image(self, image_url: str) -> dict:
        """
        Main analysis function
        
        Returns dict with:
        - health_status: Classification (Healthy/Mild/Moderate/Severe)
        - damage_percentage: Estimated damage %
        - damage_type: Type of damage detected
        - confidence_score: Confidence in analysis (0-1)
        - analysis_details: Detailed metrics
        """
        try:
            # Download and prepare image
            image = self.download_image(image_url)
            
            # Resize for consistent analysis
            image = cv2.resize(image, (400, 400))
            
            # Calculate metrics
            green_ratio = self.calculate_green_ratio(image)
            brown_ratio = self.calculate_brown_ratio(image)
            color_variance = self.calculate_color_variance(image)
            
            # Classify
            health_status, damage_percentage, damage_type = self.classify_health_status(
                green_ratio, brown_ratio
            )
            
            # Calculate confidence score
            # Higher confidence when color ratios are clear
            confidence_score = min(0.95, 0.5 + (abs(green_ratio - 50) / 100))
            confidence_score = max(0.65, confidence_score)
            
            return {
                "health_status": health_status,
                "damage_percentage": damage_percentage,
                "damage_type": damage_type,
                "confidence_score": round(confidence_score, 2),
                "analysis_details": {
                    "green_ratio": round(green_ratio, 2),
                    "brown_ratio": round(brown_ratio, 2),
                    "color_variance": round(color_variance, 2),
                    "method": "HSV color space analysis"
                }
            }
        
        except Exception as e:
            logger.error(f"Error analyzing image: {e}")
            raise ValueError(f"Could not analyze image: {str(e)}")

# Initialize analyzer
image_analyzer = CropImageAnalyzer()
