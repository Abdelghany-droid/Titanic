import pandas as pd
import EDA
import Data_Preprocessing

train = pd.read_csv("../data/Titanic_train.csv")
test = pd.read_csv("../data/Titanic_test.csv")

# separate target
y = train['Survived']
X = train.drop('Survived', axis=1)