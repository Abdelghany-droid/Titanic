import pandas as pd

def load_and_validate_data(training_path,testing_path):

    #loading datasets
    train_df = pd.read_csv(training_path)
    test_df = pd.read_csv(testing_path)


    #defining irrelevant columns and drop them
    cols_to_drop = ['PassengerId','Name','Ticket','Cabin']


    y_train = train_df['Survived']
    columns_to_drop = cols_to_drop + ['Survived']
    x_train = train_df.drop(columns=columns_to_drop)
    x_test = test_df.drop(columns=cols_to_drop)


    #Report missing values
    for df,name in [(x_train,"Training Set"),(x_test,"Testing Set")]:
        missing = df.isnull().sum()
        print(f"---Missing values in {name}---")
        print(missing[missing>0])
        print("\n")



    #validate datatypes
    print("---Data Types---")
    print(x_train.dtypes)
    print("\n")



    #Consistency Check
    print("---Consistency Check---")
    assert list(x_train.columns) == list(x_test.columns) , "Feature mismatch between Train and Test!"
    print("Validation Successful: Structures are consistent.\n")


    return x_train, y_train , x_test