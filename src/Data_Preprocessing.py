import pandas as pd
from sklearn.preprocessing import MinMaxScaler

def read_data():
    train = pd.read_csv("../data/Titanic_train.csv")
    test = pd.read_csv("../data/Titanic_test.csv")
    return train,test


# Simple Cleaning
def simplify_columns(df):
    df = df.copy()

    # standardize text (remove spaces + lowercase)
    if 'Sex' in df.columns:
        df['Sex'] = df['Sex'].str.lower().str.strip()

    if 'Embarked' in df.columns:
        df['Embarked'] = df['Embarked'].str.upper().str.strip()

    return df


# Handle Missing Values
def fill_missing_values(df):
    df = df.copy()

    #Fill Embarked with Mode (categorical)
    if 'Embarked' in df.columns:
        most_common = df['Embarked'].mode()[0]
        df['Embarked'] = df['Embarked'].fillna(most_common)

    #Fill Age with Median (Numerical)
    if 'Age' in df.columns:
        median_age = df['Age'].median()
        df['Age'] = df['Age'].fillna(median_age)

    return df


# Encoding
def encode_data(df):
    df = df.copy()

    # convert Sex to numbers
    if 'Sex' in df.columns:
        df['Sex'] = df['Sex'].map({'male': 0, 'female': 1})

    # apply one-hot encoding to categorical columns
    cat_cols = []
    if 'Embarked' in df.columns:
        cat_cols.append('Embarked')
    if 'Pclass' in df.columns:
        cat_cols.append('Pclass')
    df = pd.get_dummies(df, columns=cat_cols,drop_first=True)

    #Feature Engineering - Joining SibSp and Parch into FamilySize
    df['FamilySize'] = df['SibSp'] + df['Parch'] + 1

    return df


#Drop Columns
def drop_columns(df):
    df=df.copy()

    if 'Name' in df.columns:
        df.drop('Name', axis=1, inplace=True)
    if 'Ticket' in df.columns:
        df.drop('Ticket', axis=1, inplace=True)
    if 'Cabin' in df.columns:
        df.drop('Cabin', axis=1, inplace=True)
    if 'PassengerId' in df.columns:
        df.drop('PassengerId', axis=1, inplace=True)
    if 'SibSp' in df.columns:
        df.drop('SibSp', axis=1, inplace=True)
    if 'Parch' in df.columns:
        df.drop('Parch', axis=1, inplace=True)

    return df


# Full preprocessing
def preprocess(df):
    df = simplify_columns(df)
    df = fill_missing_values(df)
    df = encode_data(df)
    df = drop_columns(df)

    return df


# Match columns between train & test
def match_columns(train_df, test_df):
    train_df, test_df = train_df.align(test_df, join='left', axis=1, fill_value=0)
    return train_df, test_df

#Scaling
def feature_scaling(train_df, test_df):
    scaler = MinMaxScaler()
    cols_to_scale = []

    if 'Age' in train_df.columns:
        cols_to_scale.append('Age')
    if 'Fare' in train_df.columns:
        cols_to_scale.append('Fare')

    train_df[cols_to_scale] = scaler.fit_transform(train_df[cols_to_scale])
    test_df[cols_to_scale] = scaler.transform(test_df[cols_to_scale])

    return train_df, test_df


# separate target
def separate_target(df,target):
    y = df[target]
    x = df.drop(target, axis=1)
    return x,y

if __name__ == "__main__":
    train,test=read_data()

    X,Y=separate_target(train,'Survived')

    # preprocess data
    X = preprocess(X)
    test = preprocess(test)

    # make columns same
    X, test = match_columns(X, test)

    #scale data
    X,test=feature_scaling(X,test)
    print("Train shape:", X.shape)
    print("Test shape:", test.shape)

    print("\nTrain Columns:")
    print(X.columns)
    print("\nTest Columns:")
    print(test.columns)

    print("\nSample:")
    print(X.head())